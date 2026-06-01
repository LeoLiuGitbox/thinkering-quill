import {
  AR_KNOWLEDGE_POINTS,
  KnowledgePoint,
  KnowledgePointCode,
  SessionDifficulty,
} from "@/types/game";
import { TopicAllocation } from "@/lib/session";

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

type GeneratedARQuestion = {
  type: "sequence" | "pattern";
  questionText: string;
  gridData: ARCell[][];
  options: ARCell[];
  correct: "A" | "B" | "C" | "D";
  explanation: string;
  knowledgePointCode: KnowledgePointCode;
  estimatedReadTimeMs: number;
};

const LABELS = ["A", "B", "C", "D"] as const;
const ROTATIONS: ARRotation[] = [0, 45, 90, 135, 180, 225, 270, 315];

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

function emptyCell(): ARCell {
  return cell({ shape: "empty", fill: "outline", size: "small", color: "grey" });
}

function compound(elements: ARCell[]): ARCell {
  return cell({
    shape: "empty",
    fill: "outline",
    size: "small",
    color: "grey",
    elements,
  });
}

function rotate(rotation: ARRotation, offset: number): ARRotation {
  const index = ROTATIONS.indexOf(rotation);
  return ROTATIONS[(index + offset + ROTATIONS.length) % ROTATIONS.length];
}

function arrangeOptions(correctCell: ARCell, distractors: ARCell[], questionIndex: number) {
  const correctIndex = questionIndex % 4;
  const options = distractors.slice(0, 3);
  options.splice(correctIndex, 0, correctCell);
  return {
    options,
    correct: LABELS[correctIndex],
  };
}

function expandTopics(familiarTopics: TopicAllocation[], challengeTopics: TopicAllocation[]) {
  const expanded: KnowledgePoint[] = [];
  for (const allocation of [...challengeTopics, ...familiarTopics]) {
    for (let i = 0; i < allocation.count; i++) expanded.push(allocation.point);
  }
  return expanded.length > 0 ? expanded : AR_KNOWLEDGE_POINTS;
}

function estimatedReadTime(difficulty: SessionDifficulty) {
  return difficulty === "Archmage" ? 19000 : difficulty === "Journeyman" ? 16000 : 13000;
}

function sequenceQuestionText(questionIndex: number) {
  const variants = [
    "Which tile comes next in the sequence?",
    "Which option continues the sequence?",
    "What is the next tile in this row?",
    "Which answer best follows the pattern shown?",
  ];
  return variants[questionIndex % variants.length];
}

function patternQuestionText(questionIndex: number) {
  const variants = [
    "Which tile completes the pattern?",
    "Which option belongs in the empty square?",
    "What should replace the question mark?",
    "Which answer completes the grid?",
    "Which tile fits the missing space?",
  ];
  return variants[questionIndex % variants.length];
}

function rotationSequence(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  const step = difficulty === "Apprentice" ? 2 : difficulty === "Journeyman" ? 1 : 3;
  const start: ARRotation = difficulty === "Archmage" ? 45 : 0;
  const gridData = [[0, 1, 2, 3].map((i) => cell({
    shape: "arrow",
    rotation: rotate(start, i * step),
    fill: i % 2 === 0 && difficulty !== "Apprentice" ? "outline" : "solid",
    color: "black",
  }))];
  const answer = cell({
    shape: "arrow",
    rotation: rotate(start, 4 * step),
    fill: difficulty !== "Apprentice" ? "outline" : "solid",
    color: "black",
  });
  const { options, correct } = arrangeOptions(answer, [
    cell({ ...answer, rotation: rotate(answer.rotation, 1) }),
    cell({ ...answer, rotation: rotate(answer.rotation, -1) }),
    cell({ ...answer, fill: answer.fill === "solid" ? "outline" : "solid" }),
  ], questionIndex);

  return {
    type: "sequence",
    questionText: sequenceQuestionText(questionIndex),
    gridData,
    options,
    correct,
    explanation: `The arrow rotates by ${step * 45} degrees each step. Continue the same turn from the fourth tile to find the next tile.`,
    knowledgePointCode: point.code,
    estimatedReadTimeMs: estimatedReadTime(difficulty),
  };
}

function positionSequence(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  const positions: ARPosition[] = difficulty === "Apprentice"
    ? ["W", "C", "E", "C", "W"]
    : ["NW", "N", "NE", "E", "SE"];
  const gridData = [[0, 1, 2, 3].map((i) => cell({
    shape: "star",
    position: positions[i],
    fill: i % 2 === 0 ? "solid" : "outline",
    color: i % 2 === 0 ? "black" : "grey",
  }))];
  const answer = cell({ shape: "star", position: positions[4], fill: "solid", color: "black" });
  const { options, correct } = arrangeOptions(answer, [
    cell({ ...answer, position: "N" }),
    cell({ ...answer, position: "SW" }),
    cell({ ...answer, fill: "outline", color: "grey" }),
  ], questionIndex);

  return {
    type: "sequence",
    questionText: sequenceQuestionText(questionIndex),
    gridData,
    options,
    correct,
    explanation: "The shape moves through the same positions in order. The fill alternates as a checking clue, so the next tile must continue both rules.",
    knowledgePointCode: point.code,
    estimatedReadTimeMs: estimatedReadTime(difficulty),
  };
}

function fillCountPattern(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  const shapes: ARShape[] = ["circle", "square", "triangle"];
  const fills: ARFill[] = difficulty === "Apprentice"
    ? ["solid", "outline", "solid"]
    : ["solid", "outline", "striped"];
  const gridData = shapes.map((shape, row) =>
    fills.map((fill, col) => {
      if (row === 2 && col === 2) return emptyCell();
      return cell({
        shape,
        fill,
        count: difficulty === "Archmage" ? ((row + col) % 3) + 1 : undefined,
        color: col === 1 ? "grey" : "black",
        size: row === 1 ? "small" : "large",
      });
    })
  );
  const answer = cell({
    shape: "triangle",
    fill: fills[2],
    count: difficulty === "Archmage" ? 2 : undefined,
    color: "black",
    size: "large",
  });
  const { options, correct } = arrangeOptions(answer, [
    cell({ ...answer, shape: "square" }),
    cell({ ...answer, fill: "outline", color: "grey" }),
    cell({ ...answer, count: difficulty === "Archmage" ? 3 : undefined, size: "small" }),
  ], questionIndex);

  return {
    type: "pattern",
    questionText: patternQuestionText(questionIndex),
    gridData,
    options,
    correct,
    explanation: "Each row keeps one shape family. Across the columns, the fill pattern is repeated. The missing tile must match the third column rule and the third row shape.",
    knowledgePointCode: point.code,
    estimatedReadTimeMs: estimatedReadTime(difficulty),
  };
}

function rotationMatrix(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  const shapes: ARShape[] = ["arrow", "triangle", "pentagon"];
  const gridData = shapes.map((shape, row) =>
    [0, 1, 2].map((col) => {
      if (row === 2 && col === 2) return emptyCell();
      return cell({
        shape,
        rotation: rotate((row * 45) as ARRotation, col * (difficulty === "Archmage" ? 2 : 1)),
        fill: row === 1 ? "outline" : "solid",
        color: col === 1 ? "grey" : "black",
      });
    })
  );
  const answer = cell({
    shape: "pentagon",
    rotation: difficulty === "Archmage" ? 180 : 90,
    fill: "solid",
    color: "black",
  });
  const { options, correct } = arrangeOptions(answer, [
    cell({ ...answer, rotation: rotate(answer.rotation, 1) }),
    cell({ ...answer, shape: "triangle" }),
    cell({ ...answer, fill: "outline", color: "grey" }),
  ], questionIndex);

  return {
    type: "pattern",
    questionText: patternQuestionText(questionIndex),
    gridData,
    options,
    correct,
    explanation: "Read each row from left to right. The shape family stays fixed within a row while the rotation advances by the same amount across the columns.",
    knowledgePointCode: point.code,
    estimatedReadTimeMs: estimatedReadTime(difficulty),
  };
}

function combinationPattern(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  const a = (shape: ARShape, position: ARPosition, color: "black" | "grey" = "black") =>
    cell({ shape, position, color, fill: "solid", size: "small" });
  const rows = [
    [a("circle", "W"), a("triangle", "E", "grey")],
    [a("square", "N"), a("star", "S", "grey")],
    [a("pentagon", "NW"), a("cross", "SE", "grey")],
  ];
  const combine = (left: ARCell, right: ARCell) => compound([
    { ...left, layer: 1 },
    { ...right, layer: 2 },
  ]);
  const gridData = rows.map((row, idx) => [
    row[0],
    row[1],
    idx === 2 ? emptyCell() : combine(row[0], row[1]),
  ]);
  const answer = combine(rows[2][0], rows[2][1]);
  const { options, correct } = arrangeOptions(answer, [
    combine(rows[2][1], rows[2][0]),
    combine(rows[1][0], rows[2][1]),
    cell({ shape: "cross", position: "C", fill: "outline", color: "grey" }),
  ], questionIndex);

  return {
    type: "pattern",
    questionText: patternQuestionText(questionIndex),
    gridData,
    options,
    correct,
    explanation: "In each row, the third tile combines the elements from the first two tiles without changing their positions. The missing tile must combine the pentagon at NW and the cross at SE.",
    knowledgePointCode: point.code,
    estimatedReadTimeMs: estimatedReadTime(difficulty),
  };
}

function markOverlayPattern(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  const make = (shape: ARShape, rotation: ARRotation, mark: ARCell["mark"], color: "black" | "grey") => compound([
    cell({ shape, rotation, fill: "outline", color, size: "large", layer: 1 }),
    cell({ shape: "circle", mark, fill: "solid", color: "black", size: "small", layer: 2 }),
  ]);
  const gridData = [
    [make("triangle", 0, "dot", "black"), make("triangle", 90, "ring", "grey"), make("triangle", 180, "line", "black")],
    [make("square", 0, "ring", "grey"), make("square", 90, "line", "black"), make("square", 180, "dot", "grey")],
    [make("pentagon", 0, "line", "black"), make("pentagon", 90, "dot", "grey"), emptyCell()],
  ];
  const answer = make("pentagon", 180, "ring", "black");
  const { options, correct } = arrangeOptions(answer, [
    make("pentagon", 90, "ring", "black"),
    make("pentagon", 180, "dot", "grey"),
    make("square", 180, "ring", "black"),
  ], questionIndex);

  return {
    type: "pattern",
    questionText: patternQuestionText(questionIndex),
    gridData,
    options,
    correct,
    explanation: "Across each row, the outer shape keeps its family while rotation increases. The centre mark cycles dot, ring, line across rows and columns, so the missing pentagon needs the ring mark at the next rotation.",
    knowledgePointCode: point.code,
    estimatedReadTimeMs: estimatedReadTime(difficulty),
  };
}

function buildQuestion(point: KnowledgePoint, questionIndex: number, difficulty: SessionDifficulty): GeneratedARQuestion {
  if (point.code === "AR-01" || point.code === "AR-02") {
    return questionIndex % 2 === 0
      ? rotationSequence(point, questionIndex, difficulty)
      : rotationMatrix(point, questionIndex, difficulty);
  }
  if (point.code === "AR-03" || point.code === "AR-04" || point.code === "AR-05") {
    return fillCountPattern(point, questionIndex, difficulty);
  }
  if (point.code === "AR-06") {
    return positionSequence(point, questionIndex, difficulty);
  }
  if (point.code === "AR-07" || point.code === "AR-10") {
    return combinationPattern(point, questionIndex, difficulty);
  }
  if (point.code === "AR-09" || difficulty === "Archmage") {
    return markOverlayPattern(point, questionIndex, difficulty);
  }
  return questionIndex % 2 === 0
    ? fillCountPattern(point, questionIndex, difficulty)
    : rotationMatrix(point, questionIndex, difficulty);
}

export function generateARQuestions(params: {
  familiarTopics: TopicAllocation[];
  challengeTopics: TopicAllocation[];
  totalCount: number;
  difficulty: SessionDifficulty;
}) {
  const topics = expandTopics(params.familiarTopics, params.challengeTopics);
  return Array.from({ length: params.totalCount }, (_, index) => {
    const point = topics[index % topics.length];
    return buildQuestion(point, index, params.difficulty);
  });
}
