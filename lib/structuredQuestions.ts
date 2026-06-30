import { KnowledgePointCode, SessionDifficulty } from "@/types/game";

export type OptionLetter = "A" | "B" | "C" | "D";

export type QuestionMetadata = {
  generatorId: string;
  ruleId: string;
  seed: string;
  signature: string;
  validatedBySolver: true;
};

export type GeneratedQuestion = {
  questionText: string;
  options: unknown[];
  correct: OptionLetter;
  explanation: string;
  knowledgePointCode: KnowledgePointCode | string;
  estimatedReadTimeMs: number;
  difficulty: SessionDifficulty;
  context?: string;
  passageTitle?: string;
  stimulusType?: string;
  gridData?: unknown[][];
  options_ar?: unknown[];
  type?: string;
  stimulus?: unknown;
  metadata: QuestionMetadata;
};

export function hashSeed(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number) {
  return function next() {
    let t = seed += 0x6d2b79f5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededPick<T>(items: readonly T[], index: number) {
  return items[((index % items.length) + items.length) % items.length];
}

export function seededShuffle<T>(items: T[], seed: number) {
  const result = [...items];
  const random = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function optionLetter(index: number): OptionLetter {
  return (["A", "B", "C", "D"][index] ?? "A") as OptionLetter;
}

function stripOptionPrefix(value: string) {
  return value.replace(/^\s*[A-D][.)]\s*/i, "").trim();
}

function optionSignature(value: string) {
  return stripOptionPrefix(value).toLowerCase();
}

function nearbyDistractor(correctValue: string, used: Set<string>) {
  const numericMatch = correctValue.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  if (!numericMatch) return undefined;

  const base = Number(numericMatch[1]);
  const suffix = numericMatch[2] ?? "";
  const offsets = [-3, -2, -1, 1, 2, 3, 4, 5, 10];
  for (const offset of offsets) {
    const candidateNumber = base + offset;
    if (!Number.isFinite(candidateNumber) || candidateNumber < 0) continue;
    const candidate = `${candidateNumber}${suffix}`;
    const signature = optionSignature(candidate);
    if (!used.has(signature)) return candidate;
  }

  return undefined;
}

function uniqueTextOptions(correctValue: string, distractors: string[]) {
  const used = new Set([optionSignature(correctValue)]);
  const result: string[] = [];

  for (const distractor of distractors) {
    const signature = optionSignature(distractor);
    if (!used.has(signature)) {
      used.add(signature);
      result.push(distractor);
      continue;
    }

    const fallback = nearbyDistractor(correctValue, used);
    if (!fallback) {
      throw new Error(`Could not create a unique distractor for ${correctValue}`);
    }
    used.add(optionSignature(fallback));
    result.push(fallback);
  }

  return result;
}

export function arrangeTextOptions(correctValue: string, distractors: string[], variant: number) {
  const correctIndex = variant % 4;
  const values = uniqueTextOptions(correctValue, distractors.slice(0, 3));
  values.splice(correctIndex, 0, correctValue);
  return {
    options: values.map((value, index) => `${optionLetter(index)}. ${value}`),
    correct: optionLetter(correctIndex),
  };
}

export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (!value || typeof value !== "object") return JSON.stringify(value);
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

export function makeMetadata(params: {
  generatorId: string;
  ruleId: string;
  seed: string;
  signatureSource: unknown;
}): QuestionMetadata {
  return {
    generatorId: params.generatorId,
    ruleId: params.ruleId,
    seed: params.seed,
    signature: `${params.generatorId}:${params.ruleId}:${hashSeed(stableStringify(params.signatureSource)).toString(16)}`,
    validatedBySolver: true,
  };
}

export function validateGeneratedQuestion(question: GeneratedQuestion) {
  if (question.options.length !== 4) throw new Error("Generated question must have exactly 4 options");
  const correctIndex = question.correct.charCodeAt(0) - 65;
  if (correctIndex < 0 || correctIndex >= 4) throw new Error("Generated question correct answer is out of range");
  const optionSignatures = question.options.map(stableStringify);
  if (new Set(optionSignatures).size !== optionSignatures.length) {
    throw new Error(`Generated question has duplicate options: ${question.metadata.signature}`);
  }
  return question;
}
