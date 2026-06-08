import { KnowledgePoint, KnowledgePointCode, QR_KNOWLEDGE_POINTS, SessionDifficulty } from "@/types/game";
import { TopicAllocation } from "@/lib/session";
import {
  arrangeTextOptions,
  GeneratedQuestion,
  hashSeed,
  makeMetadata,
  seededPick,
  seededShuffle,
  validateGeneratedQuestion,
} from "@/lib/structuredQuestions";

type QRFactory = (point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) => GeneratedQuestion;

function expandTopics(familiarTopics: TopicAllocation[], challengeTopics: TopicAllocation[], seed: number) {
  const allocations = seededShuffle(
    [...challengeTopics, ...familiarTopics].filter((allocation) => allocation.count > 0),
    seed
  );
  const expanded: KnowledgePoint[] = [];
  const maxCount = Math.max(0, ...allocations.map((allocation) => allocation.count));
  for (let round = 0; round < maxCount; round++) {
    for (const allocation of allocations) {
      if (round < allocation.count) expanded.push(allocation.point);
    }
  }
  return expanded.length > 0 ? expanded : QR_KNOWLEDGE_POINTS;
}

function baseQuestion(params: {
  point: KnowledgePoint;
  difficulty: SessionDifficulty;
  seed: string;
  ruleId: string;
  context: string;
  questionText: string;
  correctValue: string;
  distractors: string[];
  explanation: string;
  variant: number;
  stimulusType: string;
  stimulus: unknown;
}) {
  const arranged = arrangeTextOptions(params.correctValue, params.distractors, params.variant);
  return validateGeneratedQuestion({
    questionText: params.questionText,
    context: params.context,
    options: arranged.options,
    correct: arranged.correct,
    explanation: params.explanation,
    knowledgePointCode: params.point.code,
    estimatedReadTimeMs: 12000,
    difficulty: params.difficulty,
    stimulusType: params.stimulusType,
    stimulus: params.stimulus,
    metadata: makeMetadata({
      generatorId: "qr-rule-engine",
      ruleId: params.ruleId,
      seed: params.seed,
      signatureSource: params.stimulus,
    }),
  });
}

const sequenceFactory: QRFactory = (point, variant, difficulty, seed) => {
  const start = 3 + (variant % 5);
  const firstStep = difficulty === "Archmage" ? 4 : 2;
  const jumps = [firstStep, firstStep + 2, firstStep + 4, firstStep + 6];
  const terms = [start];
  for (const jump of jumps) terms.push(terms[terms.length - 1] + jump);
  const answer = terms[4] + firstStep + 8;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-01-growing-jumps",
    context: `A drawer shows tags following growing jumps:\nPacket tags: ${terms.join(", ")}, ?\nThe jumps increase by 2 each time.`,
    questionText: "What is the next packet tag?",
    correctValue: String(answer),
    distractors: [String(answer - 2), String(answer + 1), String(terms[4] + jumps[3])],
    explanation: `The jumps are ${jumps.join(", ")}, then ${firstStep + 8}. So ${terms[4]} + ${firstStep + 8} = ${answer}.`,
    stimulusType: "number sequence",
    stimulus: { terms, jumps, nextJump: firstStep + 8, answer },
  });
};

const probabilityFactory: QRFactory = (point, variant, difficulty, seed) => {
  const red = 3 + (variant % 4);
  const blue = 4 + (variant % 3);
  const green = 2 + (variant % 2);
  const total = red + blue + green;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-02-bag-probability",
    context: `A bag has ${red} red stones, ${blue} blue stones, and ${green} green stones.`,
    questionText: "What is the chance of choosing a blue stone?",
    correctValue: `${blue} in ${total}`,
    distractors: [`${blue} in ${blue + green}`, `${red} in ${total}`, `${green} in ${total}`],
    explanation: `There are ${total} stones in total and ${blue} are blue, so the chance is ${blue} in ${total}.`,
    stimulusType: "probability set",
    stimulus: { red, blue, green, total, favourable: blue },
  });
};

const combinatoricsFactory: QRFactory = (point, variant, difficulty, seed) => {
  const tops = 2 + (variant % 3);
  const bottoms = 3 + (variant % 2);
  const hats = difficulty === "Apprentice" ? 1 : 2 + (variant % 2);
  const answer = tops * bottoms * hats;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-03-choice-product",
    context: `A costume stall has ${tops} shirts, ${bottoms} pants, and ${hats} hats. One outfit uses one of each.`,
    questionText: "How many different outfits can be made?",
    correctValue: String(answer),
    distractors: [String(tops + bottoms + hats), String(tops * bottoms), String(answer + hats)],
    explanation: `Use the multiplication rule: ${tops} x ${bottoms} x ${hats} = ${answer}.`,
    stimulusType: "choice tree",
    stimulus: { tops, bottoms, hats, answer },
  });
};

const ratioFactory: QRFactory = (point, variant, difficulty, seed) => {
  const a = 2 + (variant % 3);
  const b = 3 + (variant % 4);
  const unit = 4 + (variant % 3);
  const total = (a + b) * unit;
  const answer = a * unit;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-04-ratio-mix",
    context: `Recipe R uses blue liquid and gold liquid in the ratio ${a}:${b}. The total mixture needed is ${total} cups.`,
    questionText: "How many cups of blue liquid are needed?",
    correctValue: String(answer),
    distractors: [String(b * unit), String(total - answer + unit), String(a + b)],
    explanation: `The ratio has ${a + b} parts. One part is ${total} / ${a + b} = ${unit}. Blue is ${a} parts, so ${a} x ${unit} = ${answer}.`,
    stimulusType: "ratio recipe",
    stimulus: { blueParts: a, goldParts: b, total, unit, answer },
  });
};

const fractionFactory: QRFactory = (point, variant, difficulty, seed) => {
  const total = 40 + variant % 5 * 8;
  const fractionNumerator = 3;
  const fractionDenominator = 8;
  const extraPercent = 25;
  const first = total * fractionNumerator / fractionDenominator;
  const second = total * extraPercent / 100;
  const answer = first + second;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-05-fraction-percent-base",
    context: `A class has ${total} tokens. Mina gets 3/8 of them. Ravi gets 25% of them.`,
    questionText: "How many tokens do Mina and Ravi get altogether?",
    correctValue: String(answer),
    distractors: [String(first), String(second), String(answer + 5)],
    explanation: `3/8 of ${total} is ${first}. 25% of ${total} is ${second}. Together they get ${answer}.`,
    stimulusType: "fraction percentage",
    stimulus: { total, fractionNumerator, fractionDenominator, extraPercent, answer },
  });
};

const rateFactory: QRFactory = (point, variant, difficulty, seed) => {
  const speed = 6 + (variant % 4) * 2;
  const time = 3 + (variant % 3);
  const answer = speed * time;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-06-rate-distance",
    context: `A beetle moves ${speed} cm each minute at a steady rate.`,
    questionText: `How far does it move in ${time} minutes?`,
    correctValue: `${answer} cm`,
    distractors: [`${speed + time} cm`, `${answer - speed} cm`, `${answer + speed} cm`],
    explanation: `Distance = rate x time, so ${speed} x ${time} = ${answer} cm.`,
    stimulusType: "rate",
    stimulus: { speed, time, answer },
  });
};

const deductionFactory: QRFactory = (point, variant, difficulty, seed) => {
  const names = seededPick([
    ["Amir", "Beatrice", "Chen", "Dana"],
    ["Ivy", "Leo", "Maya", "Noah"],
  ], variant);
  const values = [11, 14, 13, 16].map((value, index) => value + ((variant + index) % 3));
  const order = names.map((name, index) => ({ name, value: values[index] })).sort((a, b) => a.value - b.value);
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-07-ordering",
    context: names.map((name, index) => `${name} has badge ${values[index]}.`).join("\n") + "\nThe smallest badge number goes first.",
    questionText: "Who is first in the line-up?",
    correctValue: order[0].name,
    distractors: [order[1].name, order[2].name, order[3].name],
    explanation: `The smallest badge number is ${order[0].value}, held by ${order[0].name}, so ${order[0].name} is first.`,
    stimulusType: "ordering constraints",
    stimulus: { names, values, order },
  });
};

const tableFactory: QRFactory = (point, variant, difficulty, seed) => {
  const rows = [
    { day: "Mon", shells: 8 + variant % 3, stones: 5 },
    { day: "Tue", shells: 11 + variant % 4, stones: 7 },
    { day: "Wed", shells: 9, stones: 10 + variant % 3 },
  ];
  const answer = rows[1].shells - rows[0].shells;
  const table = ["| Day | Shells | Stones |", "|---|---:|---:|", ...rows.map((r) => `| ${r.day} | ${r.shells} | ${r.stones} |`)].join("\n");
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: point.code === "QR-09" ? "QR-09-chart-difference" : "QR-08-table-difference",
    context: table,
    questionText: "How many more shells were collected on Tuesday than Monday?",
    correctValue: String(answer),
    distractors: [String(rows[1].shells + rows[0].shells), String(rows[2].stones - rows[0].stones), String(answer + 2)],
    explanation: `Read the Shells column: Tuesday has ${rows[1].shells} and Monday has ${rows[0].shells}. The difference is ${answer}.`,
    stimulusType: point.code === "QR-09" ? "structured chart" : "table",
    stimulus: { rows, answer },
  });
};

const measurementFactory: QRFactory = (point, variant, difficulty, seed) => {
  const length = 8 + (variant % 4);
  const width = 3 + (variant % 3);
  const answer = length * width;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-10-rectangle-area",
    context: `A rectangular garden is ${length} m long and ${width} m wide. Area = length x width.`,
    questionText: "What is the area of the garden?",
    correctValue: `${answer} m2`,
    distractors: [`${length + width} m2`, `${2 * (length + width)} m2`, `${answer + width} m2`],
    explanation: `Use the given formula: ${length} x ${width} = ${answer} m2.`,
    stimulusType: "measurement",
    stimulus: { length, width, answer },
  });
};

const vennFactory: QRFactory = (point, variant, difficulty, seed) => {
  const apples = 15 + variant % 5;
  const crackers = 12 + variant % 4;
  const both = 4 + variant % 3;
  const answer = apples - both;
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-12-two-set-only",
    context: `${apples} children chose apples. ${crackers} chose crackers. ${both} children chose both apples and crackers, including no other snack.`,
    questionText: "How many children chose only apples?",
    correctValue: String(answer),
    distractors: [String(apples), String(apples + crackers - both), String(apples - both + 2)],
    explanation: `Only apples = apples total - both = ${apples} - ${both} = ${answer}.`,
    stimulusType: "venn two set",
    stimulus: { apples, crackers, both, answer, pairwiseMeaning: "including overlap" },
  });
};

const truthFactory: QRFactory = (point, variant, difficulty, seed) => {
  const truth = variant % 2 === 0 ? "Lina" : "Omar";
  const liar = truth === "Lina" ? "Omar" : "Lina";
  return baseQuestion({
    point, difficulty, seed, variant,
    ruleId: "QR-13-truth-liar",
    context: `One child always tells the truth and one always lies. Lina says, "Omar is lying." Omar says, "Lina is lying." Exactly one statement can be true.`,
    questionText: "Who is telling the truth in this puzzle?",
    correctValue: truth,
    distractors: [liar, "Both", "Neither"],
    explanation: `Testing the two possibilities leaves exactly one consistent assignment: ${truth} tells the truth and ${liar} lies.`,
    stimulusType: "truth table",
    stimulus: { truth, liar },
  });
};

const FACTORIES: Partial<Record<KnowledgePointCode, QRFactory>> = {
  "QR-01": sequenceFactory,
  "QR-02": probabilityFactory,
  "QR-03": combinatoricsFactory,
  "QR-04": ratioFactory,
  "QR-05": fractionFactory,
  "QR-06": rateFactory,
  "QR-07": deductionFactory,
  "QR-08": tableFactory,
  "QR-09": tableFactory,
  "QR-10": measurementFactory,
  "QR-12": vennFactory,
  "QR-13": truthFactory,
};

export function generateQRQuestions(params: {
  familiarTopics: TopicAllocation[];
  challengeTopics: TopicAllocation[];
  totalCount: number;
  difficulty: SessionDifficulty;
  seed?: string | number;
}) {
  const seedText = String(params.seed ?? `${Date.now()}-${Math.random()}`);
  const seed = hashSeed(seedText);
  const topics = expandTopics(params.familiarTopics, params.challengeTopics, seed);
  const seen = new Set<string>();
  const questions: GeneratedQuestion[] = [];

  for (let index = 0; index < params.totalCount; index++) {
    const point = topics[index % topics.length];
    const factory = FACTORIES[point.code] ?? tableFactory;
    let variant = index + (seed % 997);
    let question = factory(point, variant, params.difficulty, seedText);

    for (let attempt = 0; attempt < 8 && seen.has(question.metadata.signature); attempt++) {
      variant += 31;
      question = factory(point, variant, params.difficulty, seedText);
    }

    seen.add(question.metadata.signature);
    questions.push(question);
  }

  return questions;
}
