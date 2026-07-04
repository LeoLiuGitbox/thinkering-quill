import { chatFlash as chat, parseJSON } from "@/lib/gemini";

type Subject = "QR" | "AR" | "RC";
type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getOptions(question: UnknownRecord) {
  if (Array.isArray(question.options)) return question.options;
  if (Array.isArray(question.options_ar)) return question.options_ar;
  return [];
}

function optionLetter(index: number) {
  return String.fromCharCode(65 + index);
}

function optionText(option: unknown) {
  return typeof option === "string" ? option : JSON.stringify(option);
}

function canonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (!isRecord(value)) return value;

  const keys = Object.keys(value).filter((key) => key !== "layer").sort();
  const result: UnknownRecord = {};
  for (const key of keys) {
    result[key] = key === "elements" && Array.isArray(value[key])
      ? [...value[key]]
          .map(canonicalValue)
          .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
      : canonicalValue(value[key]);
  }
  return result;
}

function optionSignature(option: unknown) {
  return typeof option === "string"
    ? stripOptionPrefix(option).toLowerCase()
    : JSON.stringify(canonicalValue(option));
}

function stripOptionPrefix(value: string) {
  return value.replace(/^\s*[A-D][.)]\s*/i, "").trim();
}

function normaliseCorrectLetter(question: UnknownRecord) {
  const options = getOptions(question);
  const correct = typeof question.correct === "string" ? question.correct.trim() : "";
  if (/^[A-D]$/i.test(correct)) {
    return { ...question, correct: correct.toUpperCase() };
  }

  const matchIndex = options.findIndex((option) => {
    const text = stripOptionPrefix(optionText(option));
    return text.length > 0 && text.toLowerCase() === stripOptionPrefix(correct).toLowerCase();
  });

  if (matchIndex >= 0) {
    return { ...question, correct: optionLetter(matchIndex) };
  }

  return question;
}

function hasOneMatchingOption(question: UnknownRecord) {
  const options = getOptions(question);
  const correct = typeof question.correct === "string" ? question.correct.trim().toUpperCase() : "";
  const correctIndex = correct.charCodeAt(0) - 65;
  return /^[A-D]$/.test(correct) && correctIndex >= 0 && correctIndex < options.length;
}

function hasAmbiguousSetLanguage(question: UnknownRecord) {
  const knowledgePointCode =
    typeof question.knowledgePointCode === "string" ? question.knowledgePointCode : "";
  if (knowledgePointCode !== "QR-12") return false;

  const text = [
    question.context,
    question.questionText,
    ...(Array.isArray(question.options) ? question.options : []),
  ]
    .filter((item): item is string => typeof item === "string")
    .join("\n")
    .toLowerCase();

  return (
    text.includes("all three") &&
    /\b\w+\s+and\s+\w+\b/.test(text) &&
    !/\bincluding\b/.test(text) &&
    !/\bonly\b/.test(text)
  );
}

function needsAiPreflight(question: UnknownRecord, subject: Subject) {
  const metadata = isRecord(question.metadata) ? question.metadata : null;
  if (metadata?.validatedBySolver === true) return false;
  if (subject !== "AR") return true;
  if (!hasOneMatchingOption(question)) return true;
  if (hasAmbiguousSetLanguage(question)) return true;
  return false;
}

function buildPreflightPayload(questions: UnknownRecord[]) {
  return questions.map((question, index) => ({
    index,
    context: typeof question.context === "string" ? question.context : "",
    passageTitle: typeof question.passageTitle === "string" ? question.passageTitle : "",
    sourceNote: typeof question.sourceNote === "string" ? question.sourceNote : "",
    questionText: typeof question.questionText === "string" ? question.questionText : "",
    options: getOptions(question).map(optionText),
    correct: typeof question.correct === "string" ? question.correct : "",
    explanation: typeof question.explanation === "string" ? question.explanation : "",
    structuredVisual: isRecord(question.structuredVisual) ? question.structuredVisual : undefined,
    knowledgePointCode:
      typeof question.knowledgePointCode === "string" ? question.knowledgePointCode : "",
    difficulty: typeof question.difficulty === "string" ? question.difficulty : "",
  }));
}

function mergeRepairedQuestions(
  original: UnknownRecord[],
  repaired: unknown
): UnknownRecord[] {
  if (!Array.isArray(repaired) || repaired.length !== original.length) {
    throw new Error("Question preflight returned the wrong number of questions");
  }

  return repaired.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`Question preflight item ${index + 1} must be an object`);
    }
    const base = original[index];
    return normaliseCorrectLetter({
      ...base,
      context:
        typeof item.context === "string" && item.context.trim()
          ? item.context
          : base.context,
      questionText:
        typeof item.questionText === "string" && item.questionText.trim()
          ? item.questionText
          : base.questionText,
      options: Array.isArray(item.options) ? item.options : base.options,
      correct:
        typeof item.correct === "string" && item.correct.trim()
          ? item.correct
          : base.correct,
      explanation:
        typeof item.explanation === "string" && item.explanation.trim()
          ? item.explanation
          : base.explanation,
      sourceNote:
        typeof item.sourceNote === "string" && item.sourceNote.trim()
          ? item.sourceNote
          : base.sourceNote,
      structuredVisual: isRecord(item.structuredVisual) ? item.structuredVisual : base.structuredVisual,
    });
  });
}

function assertPreflightPassed(questions: UnknownRecord[]) {
  questions.forEach((question, index) => {
    const options = getOptions(question);
    const signatures = options.map(optionSignature);
    if (new Set(signatures).size !== signatures.length) {
      throw new Error(`Question ${index + 1} has duplicate or visually equivalent options`);
    }
    if (!hasOneMatchingOption(question)) {
      throw new Error(`Question ${index + 1} does not have a valid unique correct option`);
    }
    if (hasAmbiguousSetLanguage(question)) {
      throw new Error(`Question ${index + 1} has ambiguous set-intersection wording`);
    }
  });
}

export async function preflightQuestQuestions(
  rawQuestions: unknown[],
  subject: Subject
) {
  let questions = rawQuestions.map((item) => {
    if (!isRecord(item)) throw new Error("Question preflight expects flat question objects");
    return normaliseCorrectLetter(item);
  });

  const needsRepair = questions.some((question) => needsAiPreflight(question, subject));
  if (!needsRepair) {
    assertPreflightPassed(questions);
    return questions;
  }

  const system = `You are a strict pre-publication verifier for Year 5 ASET-style multiple-choice questions.
Your job is to repair questions before students see them.

Rules:
- Return valid JSON only: an array with exactly the same number of question objects.
- Confirm there is exactly one correct option.
- If wording is ambiguous, rewrite the context/question so the intended interpretation is explicit.
- If the stated correct answer is wrong, change correct to the actual correct letter.
- If the explanation identifies a different option than correct, solve the question and make correct and explanation agree.
- If no option matches the actual answer, minimally edit the options so exactly one option is correct.
- For RC questions, explanation must include a concrete evidence reference, a judgement reason, and why the distractors fail.
- For visual RC questions, name the exact row, column, label, chart value, timeline point, or opinion card that proves the answer.
- For ratio/recipe questions, labels must identify all quantities and the correct answer must match the ratio and total.
- For set/Venn questions, pairwise intersections must explicitly say either "including those who chose all three" or "only".
- Do not lower the difficulty or change the knowledge point.
- Preserve A-D option labels in option text when present.`;

  const user = `Preflight these questions. Return only the repaired JSON array.

Input:
${JSON.stringify(buildPreflightPayload(questions), null, 2)}

Required output item shape:
{
  "context": "repaired context/stimulus text",
  "questionText": "repaired question text",
  "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
  "correct": "A",
  "explanation": "Evidence: ... Correct answer reason: ... Distractor check: A ... B ... C ... D ...",
  "structuredVisual": { "type": "data_table | bar_chart | timeline | opinion_grid", "title": "optional", "...": "preserve existing structured visual data when present" }
}`;

  try {
    const repairedRaw = await chat(system, user, 8192);
    questions = mergeRepairedQuestions(questions, parseJSON<unknown>(repairedRaw));
  } catch (error) {
    console.warn(
      "Question preflight repair failed; using original generated questions after local validation.",
      error
    );
  }
  assertPreflightPassed(questions);
  return questions;
}
