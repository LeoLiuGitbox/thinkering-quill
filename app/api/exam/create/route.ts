import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatPro as chat, parseJSON } from "@/lib/gemini";
import {
  AR_KNOWLEDGE_POINTS,
  KnowledgePoint,
  KnowledgePointCode,
  QR_KNOWLEDGE_POINTS,
  RC_KNOWLEDGE_POINTS,
  SessionDifficulty,
} from "@/types/game";
import { generateARQuestions } from "@/lib/ar/generateARQuestions";
import { generateQRQuestions } from "@/lib/qr/generateQRQuestions";
import { GeneratedQuestion, stableStringify } from "@/lib/structuredQuestions";
import { TopicAllocation as SessionTopicAllocation } from "@/lib/session";
import { isTournamentSectionEnabled } from "@/lib/productConfig";

const SECTION_CONFIG: Record<
  string,
  { fullCount: number; practiceCount: number; fullMinutes: number; practiceMinutes: number }
> = {
  "Quantitative Reasoning": {
    fullCount: 35,
    practiceCount: 18,
    fullMinutes: 35,
    practiceMinutes: 18,
  },
  "Abstract Reasoning": {
    fullCount: 35,
    practiceCount: 18,
    fullMinutes: 20,
    practiceMinutes: 10,
  },
  "Reading Comprehension": {
    fullCount: 35,
    practiceCount: 18,
    fullMinutes: 35,
    practiceMinutes: 18,
  },
  "Creative Writing": {
    fullCount: 1,
    practiceCount: 1,
    fullMinutes: 25,
    practiceMinutes: 15,
  },
};

type SubjectCode = "QR" | "AR" | "RC";
type ExamMode = "full" | "practice";

interface MCQQuestion {
  questionText: string;
  options: string[];
  correct: string;
  explanation: string;
  topic: string;
  difficulty: string;
  estimatedReadTimeMs: number;
  knowledgePointCode?: string;
}

interface WritingPrompt {
  promptText: string;
  imageDescription: string;
  timeMinutes: number;
}

type TopicAllocation = {
  point: KnowledgePoint;
  count: number;
  emphasis: "balanced" | "weak_focus";
};

type ARCellLike = {
  shape?: unknown;
  rotation?: unknown;
  fill?: unknown;
  size?: unknown;
  count?: unknown;
  position?: unknown;
  mark?: unknown;
  color?: unknown;
  layer?: unknown;
  elements?: unknown;
};

const SUBJECT_CODE_BY_NAME: Record<string, SubjectCode | "CW"> = {
  "Quantitative Reasoning": "QR",
  "Abstract Reasoning": "AR",
  "Reading Comprehension": "RC",
  "Creative Writing": "CW",
};

const KNOWLEDGE_POINTS_BY_SUBJECT: Record<SubjectCode, KnowledgePoint[]> = {
  QR: QR_KNOWLEDGE_POINTS,
  AR: AR_KNOWLEDGE_POINTS,
  RC: RC_KNOWLEDGE_POINTS,
};

const QR_EXAM_NOTES = `
QR tournament quality:
- Every questionText must begin with an ASET-style stimulus block, then the question.
- Use stimulus material such as unfamiliar rule systems, gears/cycles, comparison instruments, maps, tree diagrams, grids, matrices, data tables, proportional displays, Venn/set constraints, or science-like rules.
- The student must build a model from the stimulus before answering; avoid standalone school arithmetic.
- Several consecutive questions may reuse a similar stimulus family, but each stored question must be self-contained because ExamQuestion has no context field.
- Include strong distractors: arithmetic slip, wrong operation, and common conceptual error.
`;

const AR_EXAM_NOTES = `
AR tournament quality:
- Because this tournament renderer is text-only, express visual patterns using compact ASCII/Unicode grids or cell descriptions inside questionText.
- Match ASET sample style: primarily Next in Sequence and Complete the Pattern.
- Use visual-pattern stimulus material: row sequences, 3x3 matrices, overlays, local movement, shading/texture, rotation/reflection, count/position changes, and compound symbols.
- Avoid trivial single-attribute next-step patterns and avoid batches dominated by odd-one-out or analogy.
- Each option must be a text description of the candidate visual answer.
`;

const RC_EXAM_NOTES = `
RC tournament quality:
- Each questionText must include the full stimulus material because the current tournament renderer has no separate passage field.
- Use ASET-style stimulus sets: novel extracts with line numbers, informational articles, response lists, maps/timelines, chart/figure pages, quotations, or visual-literacy descriptions.
- Use ASET-style reading: main idea, explicit retrieval, inference, vocabulary in context, structure, relationship between figures, tone, sequence, and visual literacy.
- Inference answers must be deduced from clues, not copied verbatim from the passage.
- Include one wrong option that is a true fact from the passage but answers the wrong question.
- Explanations must cite the evidence or clue used.
`;

function getSubjectCode(subject: string) {
  const code = SUBJECT_CODE_BY_NAME[subject];
  return code === "CW" ? null : code ?? null;
}

function distribute(points: KnowledgePoint[], count: number, emphasis: TopicAllocation["emphasis"]) {
  const allocations = new Map<KnowledgePointCode, number>();
  for (let i = 0; i < count; i++) {
    const point = points[i % points.length];
    allocations.set(point.code, (allocations.get(point.code) ?? 0) + 1);
  }

  return points
    .filter((point) => allocations.has(point.code))
    .map((point) => ({
      point,
      count: allocations.get(point.code) ?? 0,
      emphasis,
    }));
}

function buildBalancedAllocation(subjectCode: SubjectCode, count: number) {
  return distribute(KNOWLEDGE_POINTS_BY_SUBJECT[subjectCode], count, "balanced");
}

function buildWeakTopicAllocation(params: {
  subjectCode: SubjectCode;
  count: number;
  masteryMap: Map<KnowledgePointCode, { masteryLevel: number; totalAttempts: number }>;
}) {
  const points = KNOWLEDGE_POINTS_BY_SUBJECT[params.subjectCode];
  const ranked = [...points].sort((a, b) => {
    const aMastery = params.masteryMap.get(a.code);
    const bMastery = params.masteryMap.get(b.code);
    const aLevel = aMastery?.masteryLevel ?? 0;
    const bLevel = bMastery?.masteryLevel ?? 0;
    if (aLevel !== bLevel) return aLevel - bLevel;
    return (aMastery?.totalAttempts ?? 0) - (bMastery?.totalAttempts ?? 0);
  });

  const focusTopicCount = Math.min(
    ranked.length,
    Math.max(4, Math.ceil(params.count / 3))
  );
  const focusPoints = ranked.slice(0, focusTopicCount);
  return distribute(focusPoints, params.count, "weak_focus");
}

function buildTopicList(allocations: TopicAllocation[]) {
  return allocations
    .map(
      (item) =>
        `- ${item.point.code} "${item.point.name}" (${item.point.description}) -> ${item.count} question(s) [${item.emphasis}]`
    )
    .join("\n");
}

function normalizeOption(option: unknown, index: number) {
  const label = ["A", "B", "C", "D"][index] ?? String.fromCharCode(65 + index);
  const text = typeof option === "string" ? option : JSON.stringify(option);
  return text.match(/^[A-D]\.\s/) ? text : `${label}. ${text}`;
}

function normalizeQuestions(rawQuestions: MCQQuestion[], count: number, subjectCode: SubjectCode) {
  return rawQuestions.slice(0, count).map((question, index) => {
    const options = Array.isArray(question.options) ? question.options.slice(0, 4) : [];
    return {
      questionText: question.questionText,
      options: options.map(normalizeOption),
      correct: /^[A-D]$/.test(question.correct) ? question.correct : "A",
      explanation: question.explanation || "Review the relevant evidence and reasoning steps.",
      topic:
        question.knowledgePointCode ||
        question.topic ||
        `${subjectCode}-exam-${index + 1}`,
      difficulty: question.difficulty || "tournament",
      estimatedReadTimeMs: question.estimatedReadTimeMs || 15000,
    };
  });
}

function toSessionAllocations(allocations: TopicAllocation[]) {
  const converted: SessionTopicAllocation[] = allocations.map((allocation) => ({
    point: allocation.point,
    count: allocation.count,
    isFamiliar: allocation.emphasis === "balanced",
  }));

  return {
    familiarTopics: converted.filter((allocation) => allocation.isFamiliar),
    challengeTopics: converted.filter((allocation) => !allocation.isFamiliar),
  };
}

function describeARCell(value: unknown): string {
  if (!value || typeof value !== "object") return stableStringify(value);
  const cell = value as ARCellLike;
  if (Array.isArray(cell.elements)) {
    return `compound(${cell.elements.map(describeARCell).join(" + ")})`;
  }
  const parts = [
    cell.shape,
    cell.fill,
    cell.size,
    cell.position ? `pos ${cell.position}` : null,
    cell.rotation !== undefined ? `rot ${cell.rotation}` : null,
    cell.count !== undefined ? `count ${cell.count}` : null,
    cell.color ? `color ${cell.color}` : null,
    cell.mark ? `mark ${cell.mark}` : null,
    cell.layer ? `layer ${cell.layer}` : null,
  ].filter(Boolean);
  return parts.join(", ");
}

function formatARGrid(gridData: unknown[][] | undefined) {
  if (!gridData?.length) return "";
  return gridData
    .map((row, rowIndex) => `Row ${rowIndex + 1}: ${row.map(describeARCell).join(" | ")}`)
    .join("\n");
}

function metadataLine(question: GeneratedQuestion) {
  return `${question.metadata.generatorId}/${question.metadata.ruleId}/${question.metadata.signature}`;
}

function generatedToExamQuestion(question: GeneratedQuestion, subjectCode: SubjectCode): MCQQuestion {
  const options = question.options.map((option, index) => normalizeOption(
    subjectCode === "AR" ? describeARCell(option) : option,
    index
  ));
  const context =
    subjectCode === "AR"
      ? formatARGrid(question.gridData)
      : [question.context, question.questionText].filter(Boolean).join("\n\n");
  const questionText =
    subjectCode === "AR"
      ? `${context}\n\nQuestion: ${question.questionText}`
      : context;
  const audit = metadataLine(question);

  return {
    questionText,
    options,
    correct: question.correct,
    explanation: `${question.explanation}\n\nGenerator: ${audit}`,
    topic: question.knowledgePointCode,
    difficulty: "tournament",
    estimatedReadTimeMs: question.estimatedReadTimeMs,
    knowledgePointCode: String(question.knowledgePointCode),
  };
}

function generateDeterministicExamQuestions(params: {
  subjectCode: "QR" | "AR";
  profileId: number;
  count: number;
  mode: ExamMode;
  sectionIndex: number;
  allocations: TopicAllocation[];
}) {
  const topics = toSessionAllocations(params.allocations);
  const difficulty: SessionDifficulty = "Archmage";
  const seed = `exam-${params.profileId}-${params.subjectCode}-${params.mode}-${params.sectionIndex}-${Date.now()}-${Math.random()}`;
  const questions =
    params.subjectCode === "AR"
      ? generateARQuestions({ ...topics, totalCount: params.count, difficulty, seed })
      : generateQRQuestions({ ...topics, totalCount: params.count, difficulty, seed });

  return questions.map((question) => generatedToExamQuestion(question, params.subjectCode));
}

function buildExamPrompt(params: {
  subject: string;
  subjectCode: SubjectCode;
  count: number;
  mode: ExamMode;
  allocations: TopicAllocation[];
}) {
  const subjectNotes =
    params.subjectCode === "QR"
      ? QR_EXAM_NOTES
      : params.subjectCode === "AR"
        ? AR_EXAM_NOTES
        : RC_EXAM_NOTES;

  const focusRule =
    params.mode === "practice"
      ? "Practice Mode is adaptive by weak-topic focus only. Do NOT make the questions easier; use the target topics below more heavily while preserving tournament-grade ASET difficulty."
      : "Full Mode should be balanced across the target taxonomy and should feel like a broad ASET mock exam.";

  const system = `You are an expert WA GATE / ASET exam writer for Year 5 selective-entry preparation.
Generate tournament-grade ${params.subject} questions based on ASET-style stimulus material, not ordinary practice drills.
Return ONLY a valid JSON array. No markdown fences.`;

  const user = `Generate exactly ${params.count} ${params.subject} MCQ questions.

${focusRule}

ASET STIMULUS STYLE:
- Every MCQ must be based on stimulus material: a passage, visual/text grid, labelled figure, data table, rule system, map/timeline, response list, or compact diagram.
- Put the complete stimulus directly inside questionText before the actual question.
- Use markdown tables or compact ASCII/Unicode grids where useful; the page renderer supports markdown text.
- Do not generate standalone textbook-style questions.
- Do not use standard warmup question types.

TOPIC ALLOCATION:
${buildTopicList(params.allocations)}

${subjectNotes}

OUTPUT FORMAT:
[
  {
    "questionText": "Stimulus title\\n\\nFull stimulus material here, using labelled figures/tables/grids if useful.\\n\\nQuestion: ...",
    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "correct": "A",
    "explanation": "Specific reasoning. Name the evidence or pattern rule and explain why distractors are wrong.",
    "topic": "${params.subjectCode}-01",
    "knowledgePointCode": "${params.subjectCode}-01",
    "difficulty": "tournament",
    "estimatedReadTimeMs": 15000
  }
]

Hard constraints:
- Exactly 4 options per question.
- Exactly one correct option.
- No one-step warmup questions.
- No answers that require outside curriculum knowledge.
- The answer must not be solvable without reading the stimulus inside questionText.
- Use clear language suitable for a strong Year 5 student under exam pressure.`;

  return { system, user };
}

async function generateMCQQuestions(params: {
  subject: string;
  subjectCode: SubjectCode;
  count: number;
  mode: ExamMode;
  allocations: TopicAllocation[];
}): Promise<MCQQuestion[]> {
  const { system, user } = buildExamPrompt(params);
  const raw = await chat(system, user, 12000);
  return normalizeQuestions(
    parseJSON<MCQQuestion[]>(raw),
    params.count,
    params.subjectCode
  );
}

async function generateWritingPrompt(): Promise<WritingPrompt> {
  const system =
    "You are a WA GATE (ASET) exam question generator for Year 5-6 students. Generate high-quality exam questions matching the real ASET difficulty. Return ONLY valid JSON.";
  const user = `Generate 1 creative writing prompt for ASET. Return JSON: {promptText: string, imageDescription: string (for DALL-E), timeMinutes: 25}`;

  const raw = await chat(system, user, 1024);
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const parsed = JSON.parse(cleaned);
  return Array.isArray(parsed) ? parsed[0] : parsed;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profileId, sections, mode } = body as {
      profileId: number;
      sections: string[];
      mode: ExamMode;
    };

    if (!profileId || !sections || !mode) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const disabledSections = sections.filter((section) => !isTournamentSectionEnabled(section));
    if (disabledSections.length > 0) {
      return NextResponse.json(
        { error: `Disabled tournament section(s): ${disabledSections.join(", ")}` },
        { status: 403 }
      );
    }

    const masteryRecords = await prisma.knowledgeMastery.findMany({
      where: { profileId },
      select: {
        knowledgePointCode: true,
        masteryLevel: true,
        totalAttempts: true,
      },
    });
    const masteryMap = new Map<KnowledgePointCode, { masteryLevel: number; totalAttempts: number }>();
    for (const record of masteryRecords) {
      masteryMap.set(record.knowledgePointCode as KnowledgePointCode, {
        masteryLevel: record.masteryLevel,
        totalAttempts: record.totalAttempts,
      });
    }

    type SectionData = {
      subject: string;
      timeMinutes: number;
      questions: Array<{
        questionText: string;
        optionsJson: string;
        correctAnswer: string;
        explanation: string;
        topic: string;
        knowledgePointCode?: string;
        difficulty: string;
        sectionIndex: number;
        questionIndex: number;
      }>;
    };

    const sectionDataList: SectionData[] = [];
    let globalQuestionIndex = 0;

    for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex++) {
      const subject = sections[sectionIndex];
      const config = SECTION_CONFIG[subject];
      if (!config) continue;

      const count = mode === "full" ? config.fullCount : config.practiceCount;
      const timeMinutes = mode === "full" ? config.fullMinutes : config.practiceMinutes;
      const sectionQuestions: SectionData["questions"] = [];
      const subjectCode = getSubjectCode(subject);

      if (subject === "Creative Writing") {
        const prompt = await generateWritingPrompt();
        sectionQuestions.push({
          questionText: prompt.promptText,
          optionsJson: JSON.stringify([]),
          correctAnswer: "",
          explanation: prompt.imageDescription || "",
          topic: `section_${sectionIndex}_CW_Writing`,
          knowledgePointCode: "CW-Writing",
          difficulty: `section:${sectionIndex};mode:${mode};level:tournament`,
          sectionIndex,
          questionIndex: globalQuestionIndex++,
        });
      } else if (subjectCode) {
        const allocations =
          mode === "practice"
            ? buildWeakTopicAllocation({ subjectCode, count, masteryMap })
            : buildBalancedAllocation(subjectCode, count);

        const questions =
          subjectCode === "QR" || subjectCode === "AR"
            ? generateDeterministicExamQuestions({
                subjectCode,
                profileId,
                count,
                mode,
                sectionIndex,
                allocations,
              })
            : await generateMCQQuestions({
                subject,
                subjectCode,
                count,
                mode,
                allocations,
              });

        for (let qi = 0; qi < questions.length; qi++) {
          const q = questions[qi];
          sectionQuestions.push({
            questionText: q.questionText,
            optionsJson: JSON.stringify(q.options),
            correctAnswer: q.correct,
            explanation: q.explanation,
            topic: `section_${sectionIndex}_${subjectCode}_${q.topic}_${qi + 1}`,
            knowledgePointCode: q.knowledgePointCode,
            difficulty: `section:${sectionIndex};mode:${mode};level:tournament`,
            sectionIndex,
            questionIndex: globalQuestionIndex++,
          });
        }
      }

      sectionDataList.push({ subject, timeMinutes, questions: sectionQuestions });
    }

    const totalQuestions = sectionDataList.reduce((sum, s) => sum + s.questions.length, 0);
    const totalMinutes = sectionDataList.reduce((sum, s) => sum + s.timeMinutes, 0);

    const session = await prisma.examSession.create({
      data: {
        profileId,
        region: "Tower of Ascension",
        durationMinutes: totalMinutes,
        numQuestions: totalQuestions,
        status: "in_progress",
      },
    });

    const allQuestions = sectionDataList.flatMap((s) => s.questions);
    for (const q of allQuestions) {
      await prisma.examQuestion.create({
        data: {
          sessionId: session.id,
          questionIndex: q.questionIndex,
          questionText: q.questionText,
          optionsJson: q.optionsJson,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          knowledgePointCode: q.knowledgePointCode,
          topic: q.topic,
          difficulty: q.difficulty,
        },
      });
    }

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("POST /api/exam/create error:", error);
    return NextResponse.json({ error: "Failed to create exam session" }, { status: 500 });
  }
}
