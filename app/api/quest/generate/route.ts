import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatFlash as chat, parseJSON } from "@/lib/gemini";
import { buildSessionAllocation, hashQuestion } from "@/lib/session";
import {
  buildQRSystemPrompt,
  buildQRBatchPrompt,
  buildRCSystemPrompt,
  buildRCBatchPrompt,
} from "@/lib/prompts/mcq";
import {
  ALL_KNOWLEDGE_POINTS,
  KnowledgePointCode,
  SessionLength,
  SessionDifficulty,
  REGION_TO_SUBJECT,
  RC_KNOWLEDGE_POINTS,
} from "@/types/game";
import { TopicAllocation } from "@/lib/session";
import { getDefaultMicroSkillCode } from "@/lib/knowledge/microSkills";
import { validateQuestQuestions } from "@/lib/aiValidation";
import { preflightQuestQuestions } from "@/lib/questionPreflight";
import { writeQuestLog } from "@/lib/challengeLog";
import { generateARQuestions } from "@/lib/ar/generateARQuestions";
import { generateQRQuestions } from "@/lib/qr/generateQRQuestions";
import { isLearningSubjectEnabled } from "@/lib/productConfig";

function getString(question: Record<string, unknown>, key: string) {
  const value = question[key];
  return typeof value === "string" ? value : "";
}

function getNullableString(question: Record<string, unknown>, key: string) {
  const value = question[key];
  return typeof value === "string" && value.trim() ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getQuestionOptions(question: Record<string, unknown>) {
  if (Array.isArray(question.options)) return question.options;
  if (Array.isArray(question.options_ar)) return question.options_ar;
  return [];
}

function getVisualData(question: Record<string, unknown>) {
  const visual: Record<string, unknown> = {};
  for (const key of ["gridData", "options_ar", "staticSvg", "optionSvgs", "type", "isStatic", "evidenceQuotes", "stimulusType", "stimulus", "structuredVisual", "sourceNote", "adaptationNote", "metadata"]) {
    if (question[key] !== undefined) visual[key] = question[key];
  }
  return Object.keys(visual).length > 0 ? JSON.stringify(visual) : null;
}

function flattenStimulusPacks(raw: unknown[], sessionLength: number) {
  const flat: unknown[] = [];

  for (const item of raw) {
    const pack = item as Record<string, unknown>;
    if (!Array.isArray(pack.questions)) {
      flat.push(item);
      continue;
    }

    const stimulusText = sanitizeStimulusText(
      getString(pack, "stimulusText") || getString(pack, "passageText")
    );
    const stimulusTitle = getString(pack, "stimulusTitle") || getString(pack, "passageTitle");
    const stimulusType = getString(pack, "stimulusType") || getString(pack, "passageType");
    const sourceNote =
      getString(pack, "sourceNote") ||
      getString(pack, "sourceCitation") ||
      getString(pack, "source") ||
      getString(pack, "sourceTitle");
    const adaptationNote = getString(pack, "adaptationNote");

    for (const q of pack.questions) {
      const question = q as Record<string, unknown>;
      const metadata = isRecord(question.metadata) ? question.metadata : {};
      flat.push({
        ...question,
        context: stimulusText,
        passageTitle: stimulusTitle,
        stimulusType,
        sourceNote,
        adaptationNote,
        metadata: {
          ...metadata,
          ...(sourceNote ? { sourceNote } : {}),
          ...(adaptationNote ? { adaptationNote } : {}),
        },
      });
    }
  }

  return flat.slice(0, sessionLength);
}

async function generateAndValidateAiQuestions(params: {
  systemPrompt: string;
  userPrompt: string;
  subject: "QR" | "AR" | "RC";
  attempts?: number;
}) {
  const { systemPrompt, userPrompt, subject, attempts = 2 } = params;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const raw = await chat(systemPrompt, userPrompt, 8192);
      const parsed = parseJSON<unknown[]>(raw);
      return validateQuestQuestions(parsed, subject) as unknown[];
    } catch (error) {
      lastError = error;
      console.warn(`AI ${subject} question generation attempt ${attempt} failed`, error);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("AI question generation failed.");
}

function sanitizeStimulusText(text: string) {
  return text
    .replace(/^Figure\s+\d+\s*:\s*/gim, "Scene description: ")
    .replace(/^Figure\s+\d+\s*[—-]\s*/gim, "Scene description: ");
}

function normalizeRcKnowledgePointMix(points: typeof RC_KNOWLEDGE_POINTS): typeof RC_KNOWLEDGE_POINTS {
  const byCode = new Map(RC_KNOWLEDGE_POINTS.map((point) => [point.code, point]));
  const selectedCodes = new Set(points.map((point) => point.code));
  const include = (codes: KnowledgePointCode[]) =>
    codes
      .filter((code) => selectedCodes.has(code) || code === "RC-03" || code === "RC-02")
      .map((code) => byCode.get(code))
      .filter((point): point is NonNullable<typeof point> => point != null);

  // A single RC passage must have one coherent stimulus type. Data/table work
  // cannot be reliably mixed with static cartoon literacy in one stimulus.
  if (selectedCodes.has("RC-06")) {
    return include(["RC-06", "RC-03", "RC-02", "RC-05", "RC-08", "RC-04"]);
  }

  if (selectedCodes.has("RC-09")) {
    return include(["RC-09", "RC-03", "RC-02", "RC-05", "RC-04"]);
  }

  return points;
}

function buildTargetedAllocation(params: {
  focusKnowledgePointCodes: KnowledgePointCode[];
  sessionLength: SessionLength;
  familiar: TopicAllocation[];
  challenge: TopicAllocation[];
}): { familiar: TopicAllocation[]; challenge: TopicAllocation[] } {
  const { focusKnowledgePointCodes, sessionLength, familiar, challenge } = params;
  const allowedCodes = new Set(
    [...familiar, ...challenge].map((item) => item.point.code)
  );
  const focusPoints = focusKnowledgePointCodes
    .filter((code) => allowedCodes.has(code))
    .map((code) => ALL_KNOWLEDGE_POINTS.find((point) => point.code === code))
    .filter((point): point is NonNullable<typeof point> => point != null);

  if (focusPoints.length === 0) {
    return { familiar, challenge };
  }

  const targetChallengeCount = Math.min(
    sessionLength,
    Math.max(Math.ceil(sessionLength * 0.6), focusPoints.length)
  );

  const challengeCounts = new Map<KnowledgePointCode, number>();
  for (let i = 0; i < targetChallengeCount; i++) {
    const point = focusPoints[i % focusPoints.length];
    challengeCounts.set(point.code, (challengeCounts.get(point.code) ?? 0) + 1);
  }

  const targetedChallenge: TopicAllocation[] = focusPoints.map((point) => ({
    point,
    count: challengeCounts.get(point.code) ?? 0,
    isFamiliar: false,
  }));

  const familiarCount = Math.max(0, sessionLength - targetChallengeCount);
  let remainingFamiliar = familiarCount;
  const targetedFamiliar: TopicAllocation[] = [];
  for (const item of familiar) {
    if (remainingFamiliar <= 0) break;
    const count = Math.min(item.count, remainingFamiliar);
    if (count > 0) {
      targetedFamiliar.push({ ...item, count });
      remainingFamiliar -= count;
    }
  }

  return {
    familiar: targetedFamiliar,
    challenge: targetedChallenge,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profileId, region, sessionLength, difficulty, focusKnowledgePointCodes = [] } = body as {
      profileId: number;
      region: string;
      sessionLength: SessionLength;
      difficulty: SessionDifficulty;
      focusKnowledgePointCodes?: KnowledgePointCode[];
    };

    if (!profileId || !region || !sessionLength || !difficulty) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const subject = REGION_TO_SUBJECT[region];
    if (!subject) {
      return NextResponse.json({ error: "Invalid region" }, { status: 400 });
    }

    if (!isLearningSubjectEnabled(subject)) {
      return NextResponse.json(
        { error: `${subject} quests are not enabled in the current design.` },
        { status: 403 }
      );
    }

    // Fetch mastery map for this profile
    const masteryRecords = await prisma.knowledgeMastery.findMany({
      where: { profileId },
    });
    const masteryMap = new Map<KnowledgePointCode, number>();
    for (const record of masteryRecords) {
      masteryMap.set(record.knowledgePointCode as KnowledgePointCode, record.masteryLevel);
    }

    // Build 80/20 allocation
    let { familiar, challenge } = buildSessionAllocation({
      subject: subject as "QR" | "AR" | "RC",
      masteryMap,
      sessionLength,
    });

    ({ familiar, challenge } = buildTargetedAllocation({
      focusKnowledgePointCodes,
      sessionLength,
      familiar,
      challenge,
    }));

    // Generate questions via Claude
    let systemPrompt: string;
    let userPrompt: string;
    let questions: unknown[] | undefined;

    if (subject === "QR") {
      systemPrompt = "Deterministic QR rule engine: structured stimulus, solver-backed answers, generated distractors.";
      userPrompt = "Generated locally from topic allocation; no AI prompt is used for QR facts, options, or correct answers.";
      questions = generateQRQuestions({
        familiarTopics: familiar,
        challengeTopics: challenge,
        totalCount: sessionLength,
        difficulty,
        seed: `${profileId}-${Date.now()}-${Math.random()}`,
      });
    } else if (subject === "AR") {
      systemPrompt = "Deterministic local AR template engine: ASET-style sequence and complete-the-pattern visual questions.";
      userPrompt = "Generated locally from topic allocation; no AI prompt is used for AR visual rules.";
      questions = generateARQuestions({
        familiarTopics: familiar,
        challengeTopics: challenge,
        totalCount: sessionLength,
        difficulty,
        seed: `${profileId}-${Date.now()}-${Math.random()}`,
      });
    } else {
      // RC
      const targetedMix = [...challenge, ...familiar].map((item) => item.point);
      const knowledgePointMix = normalizeRcKnowledgePointMix(
        (targetedMix.length > 0 ? targetedMix : RC_KNOWLEDGE_POINTS) as typeof RC_KNOWLEDGE_POINTS
      );
      systemPrompt = buildRCSystemPrompt();
      userPrompt = buildRCBatchPrompt({
        passageCount: 1,
        questionsPerPassage: sessionLength,
        difficulty,
        knowledgePointMix,
        targetQuestionCount: sessionLength,
      });
    }

    if (!questions) {
      questions = await generateAndValidateAiQuestions({
        systemPrompt,
        userPrompt,
        subject: subject as "QR" | "AR" | "RC",
      });
    }

    questions = validateQuestQuestions(
      questions,
      subject as "QR" | "AR" | "RC"
    ) as unknown[];

    questions = questions.map((q, idx) => {
      const question = q as Record<string, unknown>;
      const knowledgePointCode = typeof question.knowledgePointCode === "string"
        ? question.knowledgePointCode
        : undefined;
      return {
        ...question,
        microSkillCode:
          typeof question.microSkillCode === "string"
            ? question.microSkillCode
            : getDefaultMicroSkillCode(knowledgePointCode, idx),
      };
    });

    // For AR, move `options` (cell objects) → `options_ar` so the client
    // can distinguish between visual AR options and text MCQ options
    if (subject === "AR") {
      questions = questions.map((q) => {
        const question = q as Record<string, unknown>;
        if (Array.isArray(question.options) && question.options.length > 0) {
          // If options are objects (cell data), rename to options_ar
          if (typeof question.options[0] === "object" && question.options[0] !== null) {
            return { ...question, options_ar: question.options, options: undefined };
          }
        }
        return question;
      });

    }

    // For QR/RC, flatten stimulus packs → individual persisted questions.
    if (subject === "QR" || subject === "RC") {
      questions = flattenStimulusPacks(questions, sessionLength);
    }

    questions = await preflightQuestQuestions(
      questions,
      subject as "QR" | "AR" | "RC"
    ) as unknown[];

    const preparedQuestions = questions.map((q, questionIndex) => {
      const question = q as Record<string, unknown>;
      const questionText = getString(question, "questionText");
      const options = getQuestionOptions(question);
      const correctAnswer = getString(question, "correct");
      return {
        clientQuestion: {
          ...question,
          questionIndex,
          questionHash: hashQuestion(
            questionText,
            options.map((option) =>
              typeof option === "string" ? option : JSON.stringify(option)
            )
          ),
        },
        dbQuestion: {
          questionIndex,
          questionHash: hashQuestion(
            questionText,
            options.map((option) =>
              typeof option === "string" ? option : JSON.stringify(option)
            )
          ),
          questionText,
          passageTitle: getNullableString(question, "passageTitle"),
          contextText: getNullableString(question, "context"),
          optionsJson: JSON.stringify(options),
          visualDataJson: getVisualData(question),
          correctAnswer,
          explanationText: getNullableString(question, "explanation"),
          knowledgePointCode: getNullableString(question, "knowledgePointCode"),
          microSkillCode: getNullableString(question, "microSkillCode"),
          minimumReadTimeMs:
            typeof question.estimatedReadTimeMs === "number"
              ? question.estimatedReadTimeMs
              : null,
        },
      };
    });

    const questSession = await prisma.questSession.create({
      data: {
        profileId,
        region,
        sessionLength,
        difficulty,
        questionCount: preparedQuestions.length,
        questions: {
          create: preparedQuestions.map(({ dbQuestion }) => dbQuestion),
        },
      },
      include: {
        profile: {
          select: { mageName: true },
        },
        questions: {
          orderBy: { questionIndex: "asc" },
          select: { id: true, questionIndex: true },
        },
      },
    });

    const questionIdByIndex = new Map(
      questSession.questions.map((question) => [question.questionIndex, question.id])
    );
    const clientQuestions = preparedQuestions.map(({ clientQuestion }) => ({
      ...clientQuestion,
      questQuestionId: questionIdByIndex.get(clientQuestion.questionIndex),
    }));

    const logQuestions = clientQuestions.map((clientQuestion, idx) => {
      const question = clientQuestion as Record<string, unknown>;
      return {
        idx,
        knowledgePointCode:
          typeof question.knowledgePointCode === "string"
            ? question.knowledgePointCode
            : "Unknown",
        questionText:
          typeof question.questionText === "string" ? question.questionText : "",
        context: typeof question.context === "string" ? question.context : undefined,
        options: Array.isArray(question.options)
          ? question.options.map((option: unknown) => String(option))
          : undefined,
        options_ar: Array.isArray(question.options_ar) ? question.options_ar : undefined,
        gridData: Array.isArray(question.gridData)
          ? (question.gridData as unknown[][])
          : undefined,
        type: typeof question.type === "string" ? question.type : undefined,
        metadata:
          typeof question.metadata === "object" && question.metadata !== null
            ? question.metadata
            : undefined,
        correct: typeof question.correct === "string" ? question.correct : "",
        explanation:
          typeof question.explanation === "string" ? question.explanation : "",
        hint1: "",
        hint2: "",
      };
    });

    const logPath = writeQuestLog({
      profileId,
      profileName: questSession.profile.mageName,
      subject,
      difficulty,
      systemPrompt,
      userPrompt,
      questions: logQuestions,
      createdAt: questSession.startedAt,
    });

    return NextResponse.json({
      questSessionId: questSession.id,
      questions: clientQuestions,
      logPath,
      allocation: {
        familiar,
        challenge,
        focus: challenge.map((item) => item.point.code),
        support: familiar.slice(0, Math.max(1, Math.ceil(familiar.length / 2))).map((item) => item.point.code),
        retention: familiar.slice(Math.max(1, Math.ceil(familiar.length / 2))).map((item) => item.point.code),
      },
      region,
      subject,
      sessionLength,
      difficulty,
      systemPrompt,
      userPrompt,
    });
  } catch (error) {
    console.error("POST /api/quest/generate error:", error);
    return NextResponse.json({ error: "Failed to generate questions" }, { status: 500 });
  }
}
