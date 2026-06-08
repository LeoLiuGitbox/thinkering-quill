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

test("quest generation preflights answer logic before persistence", () => {
  const route = read("app/api/quest/generate/route.ts");
  const preflight = read("lib/questionPreflight.ts");

  assert.match(route, /preflightQuestQuestions/);
  assert.match(route, /questions\s*=\s*await preflightQuestQuestions/);
  assert.match(preflight, /exactly one correct option/);
  assert.match(preflight, /subject !== "AR"/);
  assert.match(preflight, /different option than correct/);
  assert.match(preflight, /duplicate or visually equivalent options/);
  assert.match(preflight, /ambiguous set-intersection wording/);
  assert.match(preflight, /ratio\/recipe questions/);
});

test("quest hints prefer persisted preflighted questions", () => {
  const route = read("app/api/hint/route.ts");
  const playPage = read("app/quest/[region]/play/page.tsx");

  assert.match(playPage, /questQuestionId:\s*q\.question\.questQuestionId/);
  assert.match(route, /prisma\.questQuestion\.findUnique/);
  assert.match(route, /verifiedQuestionText/);
  assert.match(route, /verifiedOptions/);
});

test("quest review renders AR visual options instead of JSON", () => {
  const reviewCards = read("components/quest/QuestReviewCards.tsx");
  const playPage = read("app/quest/[region]/play/page.tsx");

  assert.match(reviewCards, /ARGridView/);
  assert.match(reviewCards, /isVisualOption/);
  assert.doesNotMatch(reviewCards, /JSON\.stringify\(opt\)/);
  assert.match(playPage, /state\.question\.options \|\| state\.question\.options_ar/);
});

test("guided reading keeps passage line numbers with their text", () => {
  const playPage = read("app/quest/[region]/play/page.tsx");

  assert.match(playPage, /normalizeEvidenceLines/);
  assert.match(playPage, /isLineNumberOnly/);
  assert.match(playPage, /startsWithLineNumber/);
  assert.match(playPage, /\(\\\[\\d\+\\\]\|\\d\+\\\.\?\)\\s\+\\S/);
  assert.match(playPage, /parts\.join\(" "\)/);
  assert.match(playPage, /isStandaloneQuote/);
  assert.match(playPage, /normalized\[normalized\.length - 1\]/);
  assert.match(playPage, /splitEvidenceLine/);
  assert.match(playPage, /\\b\(\[ap\]\)\\\.m\\\./);
  assert.match(playPage, /<dot>/);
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

test("quest school attributes increment instead of resetting to one", () => {
  const progression = read("lib/progression.ts");
  const route = read("app/api/quest/attempt/route.ts");

  assert.match(progression, /attrLogic:\s*\{\s*increment:\s*1\s*\}/);
  assert.match(progression, /attrInsight:\s*\{\s*increment:\s*1\s*\}/);
  assert.match(progression, /attrFocus:\s*\{\s*increment:\s*1\s*\}/);
  assert.match(route, /\.\.\.attrUpdate/);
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

test("tournament QR and AR generation uses solver-backed local generators", () => {
  const route = read("app/api/exam/create/route.ts");

  assert.match(route, /generateDeterministicExamQuestions/);
  assert.match(route, /generateARQuestions/);
  assert.match(route, /generateQRQuestions/);
  assert.match(route, /subjectCode === "QR" \|\| subjectCode === "AR"/);
  assert.match(route, /metadata\.signature/);
  assert.match(route, /knowledgePointCode: q\.knowledgePointCode/);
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

test("parent report exposes weekly quest learning history", () => {
  const dashboard = read("lib/parentDashboard.ts");
  const reportPage = read("app/parent/report/[profileId]/page.tsx");

  assert.match(dashboard, /getPerthWeekStart/);
  assert.match(dashboard, /getRecentWeekStarts\(8\)/);
  assert.match(dashboard, /weeklyRows/);
  assert.match(dashboard, /accuracyDeltaPct/);
  assert.match(dashboard, /session\.status === "completed"/);
  assert.match(reportPage, /LearningHistoryTable/);
  assert.match(reportPage, /Learning History/);
  assert.match(reportPage, /Quest Type/);
  assert.match(reportPage, /Improvement/);
  assert.match(reportPage, /No prior week/);
});

test("quest generation uses ASET stimulus packs instead of standard drills", () => {
  const prompts = read("lib/prompts/mcq.ts");
  const route = read("app/api/quest/generate/route.ts");

  assert.match(prompts, /ASET STIMULUS STYLE/);
  assert.match(prompts, /stimulus pack/);
  assert.match(prompts, /shared stimulus/);
  assert.match(prompts, /stimulusText/);
  assert.match(prompts, /Do not output fake image placeholders/);
  assert.match(prompts, /Scene description:/);
  assert.match(route, /sanitizeStimulusText/);
  assert.match(route, /Figure\\s\+\\d\+\\s\*:\\s\*/);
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
  const challengeLog = read("lib/challengeLog.ts");
  const playPage = read("app/quest/[region]/play/page.tsx");

  assert.match(route, /generateARQuestions/);
  assert.match(route, /no AI prompt is used for AR visual rules/);
  assert.doesNotMatch(route, /buildARBatchPrompt/);
  assert.doesNotMatch(route, /PAPER_FOLDING_QUESTIONS/);
  assert.match(generator, /function rotationFactory/);
  assert.match(generator, /function reflectionFactory/);
  assert.match(generator, /function oddOneOutFactory/);
  assert.match(generator, /function analogyFactory/);
  assert.match(generator, /seededShuffle/);
  assert.match(generator, /seen\.has\(question\.metadata\.signature\)/);
  assert.match(generator, /AR-08.+odd_one_out/s);
  assert.match(generator, /AR-10.+analogy/s);
  assert.match(challengeLog, /meta\.generatorId/);
  assert.match(challengeLog, /meta\.ruleId/);
  assert.match(playPage, /max-w-xl mx-auto/);
});

test("quest QR generation uses solver-backed rule engine", () => {
  const route = read("app/api/quest/generate/route.ts");
  const generator = read("lib/qr/generateQRQuestions.ts");
  const structured = read("lib/structuredQuestions.ts");

  assert.match(route, /generateQRQuestions/);
  assert.match(route, /no AI prompt is used for QR facts, options, or correct answers/);
  assert.doesNotMatch(route, /buildQRBatchPrompt\(\{/);
  assert.match(structured, /validatedBySolver:\s*true/);
  assert.match(generator, /QR-04-ratio-mix/);
  assert.match(generator, /QR-12-two-set-only/);
});
