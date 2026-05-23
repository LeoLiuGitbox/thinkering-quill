import fs from "fs";
import { prisma } from "@/lib/prisma";
import {
  appendQuestAnswers,
  appendWritingSubmission,
  makeQuestLogPath,
  makeWritingLogPath,
  QuestLogAnswer,
  QuestLogQuestion,
  writeQuestLog,
  writeWritingCoachingLog,
  writeWritingLog,
} from "@/lib/challengeLog";
import { REGION_TO_SUBJECT } from "@/types/game";

function parseJSON<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function questVisualData(raw: string | null) {
  const visual = parseJSON<Record<string, unknown>>(raw, {});
  return {
    options_ar: Array.isArray(visual.options_ar) ? visual.options_ar : undefined,
    gridData: Array.isArray(visual.gridData) ? (visual.gridData as unknown[][]) : undefined,
    type: typeof visual.type === "string" ? visual.type : undefined,
  };
}

export async function backfillMissingChallengeLogs() {
  const questSessions = await prisma.questSession.findMany({
    include: {
      profile: { select: { mageName: true } },
      questions: { orderBy: { questionIndex: "asc" } },
      attempts: { orderBy: { attemptedAt: "asc" } },
    },
    orderBy: { startedAt: "asc" },
  });

  for (const session of questSessions) {
    const subject = REGION_TO_SUBJECT[session.region];
    if (!subject || session.questions.length === 0) continue;

    const logPath = makeQuestLogPath(subject, session.profileId, session.startedAt);
    if (fs.existsSync(logPath)) continue;

    const questions: QuestLogQuestion[] = session.questions.map((question) => {
      const visual = questVisualData(question.visualDataJson);
      const options = parseJSON<unknown[]>(question.optionsJson, []);
      return {
        idx: question.questionIndex,
        knowledgePointCode: question.knowledgePointCode || "Unknown",
        questionText: question.questionText,
        context: question.contextText || undefined,
        options: subject === "AR" ? undefined : options.map(String),
        options_ar: visual.options_ar,
        gridData: visual.gridData,
        type: visual.type,
        correct: question.correctAnswer,
        explanation: question.explanationText || "",
        hint1: "",
        hint2: "",
      };
    });

    writeQuestLog({
      profileId: session.profileId,
      profileName: session.profile.mageName,
      subject,
      difficulty: session.difficulty,
      systemPrompt: "Unavailable: this log was backfilled from the database after generation.",
      userPrompt: "Unavailable: this log was backfilled from the database after generation.",
      questions,
      createdAt: session.startedAt,
    });

    if (session.attempts.length > 0) {
      const latestAttempt = session.attempts[session.attempts.length - 1];
      const answers: QuestLogAnswer[] = session.questions.map((question) => {
        const attempt = session.attempts.find((a) => a.questionHash === question.questionHash);
        return {
          idx: question.questionIndex,
          knowledgePointCode: question.knowledgePointCode || "Unknown",
          userAnswer: attempt?.userAnswer || "",
          correct: question.correctAnswer,
          isCorrect: attempt?.isCorrect || false,
          hintsUsed: attempt?.hintsUsed || 0,
          timeSpentMs: attempt?.timeSpentMs || undefined,
        };
      });

      appendQuestAnswers(logPath, {
        answers,
        totalSparks: session.totalSparks,
        correctCount: session.correctCount,
        reflection: session.reflectionText || undefined,
        submittedAt: (session.completedAt || latestAttempt.attemptedAt)
          .toISOString()
          .replace("T", " ")
          .slice(0, 19),
      });
    }
  }

  const writingSessions = await prisma.writingSession.findMany({
    include: { profile: { select: { mageName: true } } },
    orderBy: { createdAt: "asc" },
  });

  for (const session of writingSessions) {
    const logPath = makeWritingLogPath(session.id, session.createdAt);
    if (fs.existsSync(logPath)) continue;

    if (session.sessionMode !== "full_task") {
      if (session.status !== "completed" || !session.draftV1) continue;
      writeWritingCoachingLog({
        sessionId: session.id,
        createdAt: session.createdAt,
        profileId: session.profileId,
        profileName: session.profile.mageName,
        mode: session.sessionMode,
        targetSkill: session.targetSkill,
        promptText: session.promptText || "",
        draftV1: session.draftV1,
        draftV2: session.draftV2,
        feedback: parseJSON(session.feedbackSummaryJson || session.feedbackJson, {}),
        sparksEarned: session.sparksEarned,
        submittedAt: (session.completedAt || session.createdAt)
          .toISOString()
          .replace("T", " ")
          .slice(0, 19),
      });
      continue;
    }

    if (!session.imageDescription || !session.imagePath || !session.promptCue) continue;

    writeWritingLog({
      sessionId: session.id,
      createdAt: session.createdAt,
      profileId: session.profileId,
      profileName: session.profile.mageName,
      imageDescription: session.imageDescription,
      imagePath: session.imagePath,
      promptCue: session.promptCue,
      sceneSystemPrompt: "Unavailable: this log was backfilled from the database after scene generation.",
      sceneUserPrompt: "Unavailable: this log was backfilled from the database after scene generation.",
    });

    if (session.status === "completed" && session.userResponse) {
      appendWritingSubmission(logPath, {
        writingText: session.userResponse,
        wordCount: session.userResponse.split(/\s+/).filter(Boolean).length,
        feedback: parseJSON(session.feedbackSummaryJson || session.feedbackJson, {}),
        sparksEarned: session.sparksEarned,
        submittedAt: (session.completedAt || session.createdAt)
          .toISOString()
          .replace("T", " ")
          .slice(0, 19),
      });
    }
  }
}
