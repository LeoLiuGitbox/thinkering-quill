import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("quest attempts are scored from persisted server questions", () => {
  const route = read("app/api/quest/attempt/route.ts");

  assert.match(route, /prisma\.questQuestion\.findFirst/);
  assert.doesNotMatch(route, /const\s*\{[\s\S]*correctAnswer[\s\S]*\}\s*=\s*body/);
});

test("exam answer saves do not reveal correctness during the exam", () => {
  const route = read("app/api/exam/answer/route.ts");

  assert.match(route, /return NextResponse\.json\(\{ ok: true \}\)/);
  assert.doesNotMatch(route, /return NextResponse\.json\(\{ ok: true, isCorrect/);
});

test("tournament review shows full missed-question context", () => {
  const page = read("app/tournament/[sessionId]/page.tsx");

  assert.match(page, /Wrong only/);
  assert.match(page, /\{q\.questionText\}/);
  assert.doesNotMatch(page, /q\.questionText\.slice/);
  assert.doesNotMatch(page, /q\.explanation\.slice/);
});

test("mage hall craft mastery uses writing skill progress", () => {
  const hall = read("lib/mageHall.ts");

  assert.match(hall, /writingSkillProgress/);
  assert.match(hall, /school\.code === "craft"/);
  assert.match(hall, /masteryLevel: item\.currentLevel/);
});

test("tournament practice mode adapts by weak-topic focus without lowering difficulty", () => {
  const route = read("app/api/exam/create/route.ts");

  assert.match(route, /prisma\.knowledgeMastery\.findMany/);
  assert.match(route, /buildWeakTopicAllocation/);
  assert.match(route, /mode === "practice"/);
  assert.match(route, /weak-topic focus only/i);
  assert.match(route, /level:tournament/);
});

test("tournament generation uses subject-specific exam constraints", () => {
  const route = read("app/api/exam/create/route.ts");

  assert.match(route, /QR tournament quality/);
  assert.match(route, /AR tournament quality/);
  assert.match(route, /RC tournament quality/);
  assert.doesNotMatch(route, /difficulty: 'standard'/);
});

test("parent dashboard exposes quest difficulty and knowledge point statistics", () => {
  const dashboard = read("lib/parentDashboard.ts");
  const reportPage = read("app/parent/report/[profileId]/page.tsx");

  assert.match(dashboard, /buildQuestStatistics/);
  assert.match(dashboard, /difficultyBreakdown/);
  assert.match(dashboard, /regionDifficultyRows/);
  assert.match(dashboard, /knowledgePointRows/);
  assert.match(reportPage, /CompactQuestStatisticsTable/);
  assert.match(reportPage, /Quest Count/);
  assert.match(reportPage, /Average Accuracy Rate/);
});

test("quest generation uses ASET stimulus packs instead of standard drills", () => {
  const prompts = read("lib/prompts/mcq.ts");
  const route = read("app/api/quest/generate/route.ts");

  assert.match(prompts, /ASET STIMULUS STYLE/);
  assert.match(prompts, /stimulus pack/);
  assert.match(prompts, /shared stimulus/);
  assert.match(prompts, /stimulusText/);
  assert.match(route, /flattenStimulusPacks/);
  assert.match(route, /targetQuestionCount:\s*sessionLength/);
  assert.doesNotMatch(prompts, /DIFFICULTY_MIX/);
  assert.doesNotMatch(prompts, /STANDARD = normal/);
  assert.doesNotMatch(prompts, /EXTENSION = harder/);
});

test("tournament generation requires inline ASET stimulus material", () => {
  const route = read("app/api/exam/create/route.ts");
  const page = read("app/tournament/[sessionId]/page.tsx");

  assert.match(route, /ASET STIMULUS STYLE/);
  assert.match(route, /questionText must begin with an ASET-style stimulus block/);
  assert.match(route, /complete stimulus directly inside questionText/);
  assert.match(route, /Do not generate standalone textbook-style questions/);
  assert.match(page, /MarkdownContext/);
});

test("AR renderer supports compound ASET visual cells", () => {
  const grid = read("components/game/ARGridView.tsx");

  assert.match(grid, /elements\?: ARCell\[\]/);
  assert.match(grid, /mark\?: "dot" \| "ring" \| "line" \| "corner"/);
  assert.match(grid, /renderCellShape/);
  assert.match(grid, /#F8F4EA/);
  assert.match(grid, /#1F2937/);
});

test("quest AR generation uses deterministic local templates", () => {
  const route = read("app/api/quest/generate/route.ts");
  const generator = read("lib/ar/generateARQuestions.ts");
  const playPage = read("app/quest/[region]/play/page.tsx");

  assert.match(route, /generateARQuestions/);
  assert.match(route, /no AI prompt is used for AR visual rules/);
  assert.doesNotMatch(route, /buildARBatchPrompt/);
  assert.doesNotMatch(route, /PAPER_FOLDING_QUESTIONS/);
  assert.match(generator, /function rotationSequence/);
  assert.match(generator, /function combinationPattern/);
  assert.match(generator, /function markOverlayPattern/);
  assert.match(generator, /function sequenceQuestionText/);
  assert.match(generator, /function patternQuestionText/);
  assert.match(generator, /Which option belongs in the empty square/);
  assert.match(generator, /Which answer best follows the pattern shown/);
  assert.match(generator, /options,\n\s*correct/);
  assert.match(playPage, /max-w-xl mx-auto/);
});
