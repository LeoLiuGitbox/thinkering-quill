import { AR_KNOWLEDGE_POINTS, KnowledgePoint, KnowledgePointCode, SessionDifficulty } from "@/types/game";
import { TopicAllocation } from "@/lib/session";
import {
  GeneratedQuestion,
  hashSeed,
  makeMetadata,
  OptionLetter,
  optionLetter,
  seededPick,
  seededShuffle,
  stableStringify,
  validateGeneratedQuestion,
} from "@/lib/structuredQuestions";

type ARShape = "triangle" | "circle" | "square" | "pentagon" | "star" | "arrow" | "cross" | "empty";
type ARFill = "solid" | "outline" | "striped";
type ARSize = "small" | "large";
type ARRotation = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;
type ARPosition = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW" | "C";

type ARCell = {
  shape: ARShape;
  rotation: ARRotation;
  fill: ARFill;
  size: ARSize;
  count?: number;
  position?: ARPosition;
  mark?: "dot" | "ring" | "line" | "corner";
  color?: "black" | "white" | "grey";
  layer?: number;
  elements?: ARCell[];
};

type ARFactory = (point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) => GeneratedQuestion;

function effectiveARDifficulty(requested: SessionDifficulty, questionIndex: number): SessionDifficulty {
  if (requested === "Apprentice") return "Journeyman";
  if (requested === "Journeyman") return "Archmage";
  return questionIndex % 5 === 4 ? "Archmage" : "Journeyman";
}

const ROTATIONS: ARRotation[] = [0, 45, 90, 135, 180, 225, 270, 315];
const POSITIONS: ARPosition[] = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const LABELS = ["A", "B", "C", "D"] as const;

function cell(params: Partial<ARCell> = {}): ARCell {
  return {
    shape: params.shape ?? "circle",
    rotation: params.rotation ?? 0,
    fill: params.fill ?? "solid",
    size: params.size ?? "large",
    count: params.count,
    position: params.position,
    mark: params.mark,
    color: params.color ?? "black",
    layer: params.layer,
    elements: params.elements,
  };
}

function emptyCell() {
  return cell({ shape: "empty", fill: "outline", size: "small", color: "grey" });
}

function compound(elements: ARCell[]) {
  return cell({ shape: "empty", fill: "outline", size: "small", color: "grey", elements });
}

function rotate(rotation: ARRotation, offset: number): ARRotation {
  const index = ROTATIONS.indexOf(rotation);
  return ROTATIONS[(index + offset + ROTATIONS.length) % ROTATIONS.length];
}

function pickVariant<T>(items: readonly T[], variant: number, salt: string) {
  return seededPick(items, hashSeed(`${variant}:${salt}`));
}

function flipPosition(position: ARPosition, axis: "horizontal" | "vertical"): ARPosition {
  const horizontal: Record<ARPosition, ARPosition> = { N: "S", NE: "SE", E: "E", SE: "NE", S: "N", SW: "NW", W: "W", NW: "SW", C: "C" };
  const vertical: Record<ARPosition, ARPosition> = { N: "N", NE: "NW", E: "W", SE: "SW", S: "S", SW: "SE", W: "E", NW: "NE", C: "C" };
  return axis === "horizontal" ? horizontal[position] : vertical[position];
}

function movePosition(position: ARPosition, offset: number): ARPosition {
  if (position === "C") return "C";
  const index = POSITIONS.indexOf(position);
  return POSITIONS[(index + offset + POSITIONS.length) % POSITIONS.length];
}

function reflectCell(source: ARCell, axis: "horizontal" | "vertical"): ARCell {
  return {
    ...source,
    position: flipPosition(source.position ?? "C", axis),
    rotation: axis === "vertical" ? rotate(source.rotation, 4) : source.rotation,
  };
}

function arrangeOptions(correctCell: ARCell, distractors: ARCell[], variant: number) {
  const correctIndex = variant % 4;
  const options = distractors.slice(0, 3);
  options.splice(correctIndex, 0, correctCell);
  return { options, correct: LABELS[correctIndex] as OptionLetter };
}

function makeQuestion(params: {
  point: KnowledgePoint;
  difficulty: SessionDifficulty;
  seed: string;
  variant: number;
  ruleId: string;
  type: "sequence" | "pattern" | "odd_one_out" | "analogy";
  gridData: ARCell[][];
  options: ARCell[];
  correct: OptionLetter;
  questionText: string;
  explanation: string;
  stimulus: unknown;
}) {
  const metadata = makeMetadata({
    generatorId: "ar-rule-engine",
    ruleId: params.ruleId,
    seed: params.seed,
    signatureSource: { type: params.type, gridData: params.gridData, options: params.options, correct: params.correct },
  });
  return validateGeneratedQuestion({
    questionText: params.questionText,
    options: params.options,
    options_ar: params.options,
    correct: params.correct,
    explanation: params.explanation,
    knowledgePointCode: params.point.code,
    estimatedReadTimeMs: params.difficulty === "Archmage" ? 19000 : 15000,
    difficulty: params.difficulty,
    type: params.type,
    gridData: params.gridData,
    stimulus: params.stimulus,
    metadata,
  });
}

function rotationFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shape = pickVariant(["arrow", "triangle", "pentagon", "cross"] as const, variant, "shape");
  const step = pickVariant(difficulty === "Apprentice" ? [2, 4] : [1, 2, 3, 4], variant, "step");
  const start = pickVariant(ROTATIONS, variant, "start");
  const gridData = [[0, 1, 2, 3].map((index) => cell({ shape, rotation: rotate(start, index * step), fill: index % 2 ? "outline" : "solid" }))];
  const answer = cell({ shape, rotation: rotate(start, 4 * step), fill: "solid" });
  const arranged = arrangeOptions(answer, [
    cell({ ...answer, rotation: rotate(answer.rotation, 1) }),
    cell({ ...answer, rotation: rotate(answer.rotation, -1) }),
    cell({ ...answer, fill: "outline" }),
  ], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-01-rotation-sequence",
    type: "sequence",
    gridData,
    questionText: "Which tile comes next in the sequence?",
    explanation: `The ${shape} rotates by ${step * 45} degrees each step. The next rotation is ${answer.rotation} degrees.`,
    stimulus: { shape, start, step, answer },
  });
}

function reflectionFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const axis = pickVariant(["vertical", "horizontal"] as const, variant, "axis");
  const source = cell({
    shape: pickVariant(["arrow", "triangle", "star", "cross"] as const, variant, "source-shape"),
    position: pickVariant(["NE", "NW", "SE", "SW"] as const, variant, "source-position"),
    rotation: pickVariant([0, 45, 90, 135] as ARRotation[], variant, "source-rotation"),
    fill: "solid",
  });
  const answer = reflectCell(source, axis);
  const gridData = [[source, answer], [cell({ ...source, shape: "pentagon" }), emptyCell()]];
  const target = reflectCell(gridData[1][0], axis);
  const arranged = arrangeOptions(target, [
    cell({ ...target, position: source.position }),
    cell({ ...target, rotation: rotate(target.rotation, 2) }),
    cell({ ...target, fill: "outline" }),
  ], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: `AR-02-${axis}-reflection`,
    type: "analogy",
    gridData,
    questionText: "Which option shows the same reflection?",
    explanation: `The top pair reflects across a ${axis} mirror line. Apply the same reflection to the lower-left tile.`,
    stimulus: { axis, source, target },
  });
}

function fillFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shapes = pickVariant([["circle", "square", "triangle"], ["star", "pentagon", "cross"]] as ARShape[][], variant, "shape-row");
  const fills = pickVariant([["solid", "outline", "striped"], ["outline", "striped", "solid"], ["striped", "solid", "outline"]] as ARFill[][], variant, "fill-cycle");
  const gridData = shapes.map((shape, row) => fills.map((fill, col) => row === 2 && col === 2 ? emptyCell() : cell({ shape, fill, size: row === 1 ? "small" : "large" })));
  const answer = cell({ shape: shapes[2], fill: fills[2], size: "large" });
  const arranged = arrangeOptions(answer, [cell({ ...answer, fill: fills[1] }), cell({ ...answer, shape: shapes[1] }), cell({ ...answer, size: "small" })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-03-fill-cycle",
    type: "pattern",
    gridData,
    questionText: "Which tile completes the fill pattern?",
    explanation: `Each row keeps its shape while the fills follow ${fills.join(", ")}.`,
    stimulus: { shapes, fills, answer },
  });
}

function sizeMatrixFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shapes = pickVariant([["star", "circle", "square"], ["triangle", "pentagon", "cross"]] as ARShape[][], variant, "shape-row");
  const sizes = pickVariant([["small", "large", "small"], ["large", "small", "large"]] as ARSize[][], variant, "size-cycle");
  const gridData = shapes.map((shape, row) => sizes.map((size, col) => row === 2 && col === 2 ? emptyCell() : cell({ shape, size, fill: row === 1 ? "outline" : "solid" })));
  const answer = cell({ shape: shapes[2], size: sizes[2], fill: "solid" });
  const arranged = arrangeOptions(answer, [cell({ ...answer, size: sizes[1] }), cell({ ...answer, shape: shapes[1] }), cell({ ...answer, fill: "outline" })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-04-size-pattern",
    type: "pattern",
    gridData,
    questionText: "Which tile completes the size pattern?",
    explanation: `Across each row the sizes follow ${sizes.join(", ")}.`,
    stimulus: { shapes, sizes, answer },
  });
}

function sizeNestedFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const outerShape = pickVariant(["square", "circle", "pentagon"] as const, variant, "outer-shape");
  const innerShape = pickVariant(["triangle", "star", "cross"] as const, variant, "inner-shape");
  const fills: ARFill[] = ["solid", "outline", "striped"];
  const makeNested = (outerSize: ARSize, innerSize: ARSize, fill: ARFill) => compound([
    cell({ shape: outerShape, size: outerSize, fill: "outline", color: "grey", layer: 1 }),
    cell({ shape: innerShape, size: innerSize, fill, layer: 2 }),
  ]);
  const gridData = [[
    makeNested("large", "small", fills[0]),
    makeNested("small", "large", fills[1]),
    makeNested("large", "small", fills[2]),
    makeNested("small", "large", fills[0]),
  ]];
  const answer = makeNested("large", "small", fills[1]);
  const arranged = arrangeOptions(answer, [
    makeNested("small", "large", fills[1]),
    makeNested("large", "large", fills[1]),
    makeNested("large", "small", fills[2]),
  ], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-04-nested-size-swap",
    type: "sequence",
    gridData,
    questionText: "Which tile continues both size changes?",
    explanation: "The outer and inner shapes swap large/small each step while the inner fill cycles. The next tile needs a large outer shape, small inner shape, and the next fill.",
    stimulus: { outerShape, innerShape, answer },
  });
}

function sizeCountFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shape = pickVariant(["circle", "square", "triangle", "star"] as const, variant, "shape");
  const gridData = [[
    cell({ shape, size: "small", count: 1, fill: "solid" }),
    cell({ shape, size: "large", count: 2, fill: "outline" }),
    cell({ shape, size: "small", count: 3, fill: "striped" }),
    cell({ shape, size: "large", count: 1, fill: "solid" }),
  ]];
  const answer = cell({ shape, size: "small", count: 2, fill: "outline" });
  const arranged = arrangeOptions(answer, [
    cell({ ...answer, size: "large" }),
    cell({ ...answer, count: 3 }),
    cell({ ...answer, fill: "striped" }),
  ], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-04-size-count-cycle",
    type: "sequence",
    gridData,
    questionText: "Which tile continues the size and count sequence?",
    explanation: "Size alternates small/large, the number of shapes cycles 1, 2, 3, and the fill cycles solid, outline, striped.",
    stimulus: { shape, answer },
  });
}

function sizeFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  if (difficulty === "Archmage") {
    return variant % 2 === 0
      ? sizeNestedFactory(point, variant, difficulty, seed)
      : sizeCountFactory(point, variant, difficulty, seed);
  }
  if (difficulty === "Journeyman" && variant % 3 === 0) {
    return sizeNestedFactory(point, variant, difficulty, seed);
  }
  return sizeMatrixFactory(point, variant, difficulty, seed);
}

function countFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shapes = pickVariant([["circle", "triangle", "star"], ["square", "pentagon", "cross"]] as ARShape[][], variant, "shape-row");
  const counts = pickVariant([[1, 2, 3], [3, 1, 2], [2, 3, 1]], variant, "count-cycle");
  const gridData = shapes.map((shape, row) => counts.map((count, col) => row === 2 && col === 2 ? emptyCell() : cell({ shape, count, fill: col === 1 ? "outline" : "solid" })));
  const answer = cell({ shape: shapes[2], count: counts[2], fill: "solid" });
  const arranged = arrangeOptions(answer, [cell({ ...answer, count: counts[1] }), cell({ ...answer, shape: shapes[1] }), cell({ ...answer, fill: "outline" })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-05-count-pattern",
    type: "pattern",
    gridData,
    questionText: "Which tile has the correct number of shapes?",
    explanation: `The count pattern is ${counts.join(", ")} across each row.`,
    stimulus: { shapes, counts, answer },
  });
}

function positionPathFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const positions = pickVariant([
    ["NW", "N", "NE", "E", "SE"],
    ["SW", "W", "NW", "N", "NE"],
    ["E", "SE", "S", "SW", "W"],
  ] as ARPosition[][], variant, "path");
  const shape = pickVariant(["star", "circle", "triangle"] as const, variant, "shape");
  const gridData = [[0, 1, 2, 3].map((index) => cell({ shape, position: positions[index], fill: index % 2 ? "outline" : "solid" }))];
  const answer = cell({ shape, position: positions[4], fill: "solid" });
  const arranged = arrangeOptions(answer, [cell({ ...answer, position: positions[3] }), cell({ ...answer, position: "C" }), cell({ ...answer, fill: "outline" })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-06-position-path",
    type: "sequence",
    gridData,
    questionText: "Which tile continues the position path?",
    explanation: `The ${shape} moves through positions ${positions.slice(0, 4).join(" -> ")}; next is ${positions[4]}.`,
    stimulus: { shape, positions, answer },
  });
}

function positionDualFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shapeA = pickVariant(["star", "triangle", "circle"] as const, variant, "shape-a");
  const shapeB = pickVariant(["square", "pentagon", "cross"] as const, variant, "shape-b");
  const startA = pickVariant(["NW", "N", "NE", "E"] as ARPosition[], variant, "start-a");
  const startB = pickVariant(["SE", "S", "SW", "W"] as ARPosition[], variant, "start-b");
  const stepA = pickVariant([1, 2] as const, variant, "step-a");
  const stepB = pickVariant([-1, -2] as const, variant, "step-b");
  const makeDual = (index: number) => compound([
    cell({ shape: shapeA, position: movePosition(startA, index * stepA), fill: index % 2 === 0 ? "solid" : "outline", size: "small", layer: 1 }),
    cell({ shape: shapeB, position: movePosition(startB, index * stepB), fill: index % 2 === 0 ? "outline" : "striped", size: "small", color: "grey", layer: 2 }),
  ]);
  const gridData = [[0, 1, 2, 3].map(makeDual)];
  const answer = makeDual(4);
  const arranged = arrangeOptions(answer, [
    compound([...(answer.elements ?? []).slice(0, 1), cell({ shape: shapeB, position: movePosition(startB, 3 * stepB), fill: "outline", size: "small", color: "grey", layer: 2 })]),
    compound([cell({ shape: shapeA, position: movePosition(startA, 3 * stepA), fill: "solid", size: "small", layer: 1 }), ...(answer.elements ?? []).slice(1)]),
    compound((answer.elements ?? []).map((item) => ({ ...item, fill: item.fill === "solid" ? "outline" : "solid" }))),
  ], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-06-dual-position-countermove",
    type: "sequence",
    gridData,
    questionText: "Which tile continues both moving shapes?",
    explanation: "Track the two shapes separately: one moves clockwise while the other moves anticlockwise. The fill also alternates, so the answer must continue both position paths.",
    stimulus: { shapeA, shapeB, startA, startB, stepA, stepB, answer },
  });
}

function positionMatrixFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shape = pickVariant(["star", "triangle", "circle", "square"] as const, variant, "shape");
  const rowStarts = pickVariant([
    ["NW", "N", "NE"] as ARPosition[],
    ["W", "NW", "N"] as ARPosition[],
    ["SW", "W", "NW"] as ARPosition[],
  ], variant, "row-starts");
  const fills: ARFill[] = ["solid", "outline", "striped"];
  const makeItem = (row: number, col: number) => cell({
    shape,
    position: movePosition(rowStarts[row], col),
    fill: fills[(row + col) % fills.length],
    rotation: rotate(0, row + col),
  });
  const gridData = [0, 1, 2].map((row) =>
    [0, 1, 2].map((col) => row === 2 && col === 2 ? emptyCell() : makeItem(row, col))
  );
  const answer = makeItem(2, 2);
  const arranged = arrangeOptions(answer, [
    cell({ ...answer, position: movePosition(answer.position ?? "C", -1) }),
    cell({ ...answer, fill: fills[(2 + 1) % fills.length] }),
    cell({ ...answer, rotation: rotate(answer.rotation, -1) }),
  ], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-06-position-matrix",
    type: "pattern",
    gridData,
    questionText: "Which tile completes the position matrix?",
    explanation: "Across each row, the shape moves one compass step clockwise. Down the rows, the starting position also shifts, and the fill cycles by row and column.",
    stimulus: { shape, rowStarts, answer },
  });
}

function positionFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  if (difficulty === "Archmage") {
    return variant % 2 === 0
      ? positionDualFactory(point, variant, difficulty, seed)
      : positionMatrixFactory(point, variant, difficulty, seed);
  }
  if (difficulty === "Journeyman" && variant % 3 === 0) {
    return positionDualFactory(point, variant, difficulty, seed);
  }
  return positionPathFactory(point, variant, difficulty, seed);
}

function combinationFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const left = cell({ shape: pickVariant(["circle", "square", "pentagon"] as const, variant, "left-shape"), position: "NW", size: "small" });
  const right = cell({ shape: pickVariant(["triangle", "star", "cross"] as const, variant, "right-shape"), position: "SE", color: "grey", size: "small" });
  const combine = (a: ARCell, b: ARCell) => compound([{ ...a, layer: 1 }, { ...b, layer: 2 }]);
  const row1 = [cell({ shape: "circle", position: "W", size: "small" }), cell({ shape: "triangle", position: "E", color: "grey", size: "small" })];
  const row2 = [cell({ shape: "square", position: "N", size: "small" }), cell({ shape: "star", position: "S", color: "grey", size: "small" })];
  const answer = combine(left, right);
  const gridData = [[row1[0], row1[1], combine(row1[0], row1[1])], [row2[0], row2[1], combine(row2[0], row2[1])], [left, right, emptyCell()]];
  const arranged = arrangeOptions(answer, [combine(cell({ ...left, position: "NE" }), right), combine(row2[0], right), cell({ shape: right.shape, position: "C", fill: "outline" })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-07-superimposition",
    type: "pattern",
    gridData,
    questionText: "Which option combines the first two tiles in the row?",
    explanation: "In each row, the third tile superimposes the first two tiles without changing their positions.",
    stimulus: { left, right, answer },
  });
}

function oddOneOutFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const sharedShape = pickVariant(["circle", "triangle", "square", "star"] as const, variant, "shared-shape");
  const oddShape = pickVariant(["cross", "pentagon", "arrow"] as const, variant, "odd-shape");
  const cells = [
    cell({ shape: sharedShape, fill: "solid", rotation: 0 }),
    cell({ shape: sharedShape, fill: "outline", rotation: 90 }),
    cell({ shape: sharedShape, fill: "striped", rotation: 180 }),
    cell({ shape: oddShape, fill: "solid", rotation: 270 }),
  ];
  const oddIndex = variant % 4;
  const arrangedCells = [...cells];
  [arrangedCells[oddIndex], arrangedCells[3]] = [arrangedCells[3], arrangedCells[oddIndex]];
  const correct = optionLetter(oddIndex);
  return makeQuestion({
    point, difficulty, seed, variant,
    ruleId: "AR-08-true-odd-one-out",
    type: "odd_one_out",
    gridData: [arrangedCells],
    options: arrangedCells,
    correct,
    questionText: "Which tile is the odd one out?",
    explanation: `Exactly three tiles use the ${sharedShape} shape. The odd tile uses ${oddShape}.`,
    stimulus: { sharedShape, oddShape, oddIndex },
  });
}

function multiAttributeFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const shape = pickVariant(["arrow", "triangle", "star"] as const, variant, "shape");
  const fills: ARFill[] = ["solid", "outline", "striped"];
  const positions: ARPosition[] = ["NW", "N", "NE", "E", "SE"];
  const gridData = [[0, 1, 2, 3].map((index) => cell({ shape, rotation: rotate(0, index), fill: fills[index % fills.length], position: positions[index] }))];
  const answer = cell({ shape, rotation: rotate(0, 4), fill: fills[1], position: positions[4] });
  const arranged = arrangeOptions(answer, [cell({ ...answer, rotation: rotate(answer.rotation, 1) }), cell({ ...answer, fill: fills[0] }), cell({ ...answer, position: positions[3] })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-09-multi-attribute-sequence",
    type: "sequence",
    gridData,
    questionText: "Which tile follows all three changing attributes?",
    explanation: "Track rotation, fill, and position separately; the correct tile continues all three rules.",
    stimulus: { shape, fills, positions, answer },
  });
}

function analogyFactory(point: KnowledgePoint, variant: number, difficulty: SessionDifficulty, seed: string) {
  const base = cell({ shape: pickVariant(["arrow", "triangle", "star", "cross"] as const, variant, "base-shape"), rotation: 0, fill: "solid", position: "W" });
  const transform = (source: ARCell) => cell({ ...source, rotation: rotate(source.rotation, 2), fill: source.fill === "solid" ? "outline" : "solid", position: "E" });
  const a = base;
  const b = transform(a);
  const c = cell({ shape: pickVariant(["circle", "square", "pentagon"] as const, variant, "target-shape"), rotation: 45, fill: "solid", position: "W" });
  const answer = transform(c);
  const gridData = [[a, b], [c, emptyCell()]];
  const arranged = arrangeOptions(answer, [cell({ ...answer, rotation: c.rotation }), cell({ ...answer, fill: c.fill }), cell({ ...answer, position: "W" })], variant);
  return makeQuestion({
    point, difficulty, seed, variant, ...arranged,
    ruleId: "AR-10-analogy-transform",
    type: "analogy",
    gridData,
    questionText: "A changes to B in the same way that C changes to which option?",
    explanation: "A changes to B by rotating 90 degrees, changing fill, and moving from W to E. Apply the same transformation to C.",
    stimulus: { a, b, c, answer },
  });
}

const FACTORIES: Record<string, ARFactory> = {
  "AR-01": rotationFactory,
  "AR-02": reflectionFactory,
  "AR-03": fillFactory,
  "AR-04": sizeFactory,
  "AR-05": countFactory,
  "AR-06": positionFactory,
  "AR-07": combinationFactory,
  "AR-08": oddOneOutFactory,
  "AR-09": multiAttributeFactory,
  "AR-10": analogyFactory,
};

function expandTopics(familiarTopics: TopicAllocation[], challengeTopics: TopicAllocation[], seed: number) {
  const allocations = seededShuffle([...challengeTopics, ...familiarTopics].filter((allocation) => allocation.count > 0), seed);
  const expanded: KnowledgePoint[] = [];
  const maxCount = Math.max(0, ...allocations.map((allocation) => allocation.count));
  for (let round = 0; round < maxCount; round++) {
    for (const allocation of allocations) {
      if (round < allocation.count) expanded.push(allocation.point);
    }
  }
  return expanded.length > 0 ? expanded : AR_KNOWLEDGE_POINTS;
}

function isValidARQuestion(question: GeneratedQuestion) {
  if (question.knowledgePointCode === "AR-08" && question.type !== "odd_one_out") return false;
  if (question.knowledgePointCode === "AR-10" && question.type !== "analogy") return false;
  if (question.knowledgePointCode === "AR-02" && question.metadata.ruleId.includes("rotation")) return false;
  return question.options.length === 4 && new Set(question.options.map(stableStringify)).size === 4;
}

function needsRuleDiversity(code: string) {
  return code === "AR-04" || code === "AR-06";
}

export function generateARQuestions(params: {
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
  const lastRuleByCode = new Map<string, string>();
  const questions: GeneratedQuestion[] = [];

  for (let index = 0; index < params.totalCount; index++) {
    const point = topics[index % topics.length];
    const factory = FACTORIES[point.code] ?? multiAttributeFactory;
    const effectiveDifficulty = effectiveARDifficulty(params.difficulty, index);
    const stretchOffset = params.difficulty === "Archmage" && effectiveDifficulty === "Archmage" ? 5000 : 0;
    let variant = index + (seed % 997) + stretchOffset;
    let question = factory(point, variant, effectiveDifficulty, seedText);
    const repeatsLastRule = () =>
      needsRuleDiversity(point.code) &&
      lastRuleByCode.get(point.code) === question.metadata.ruleId;

    for (let attempt = 0; attempt < 12 && (!isValidARQuestion(question) || seen.has(question.metadata.signature) || repeatsLastRule()); attempt++) {
      variant += 23;
      question = factory(point, variant, effectiveDifficulty, seedText);
    }

    if (!isValidARQuestion(question) || seen.has(question.metadata.signature) || repeatsLastRule()) {
      throw new Error(`Unable to generate unique valid AR question for ${point.code}`);
    }

    seen.add(question.metadata.signature);
    lastRuleByCode.set(point.code, question.metadata.ruleId);
    questions.push(question);
  }

  return questions;
}
