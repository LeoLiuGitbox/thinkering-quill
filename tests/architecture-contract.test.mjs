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
  assert.match(preflight, /concrete evidence reference/);
  assert.match(preflight, /Distractor check/);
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

test("reading comprehension quests use one passage with multiple questions", () => {
  const route = read("app/api/quest/generate/route.ts");
  const prompts = read("lib/prompts/mcq.ts");
  const questPage = read("app/quest/[region]/page.tsx");
  const playPage = read("app/quest/[region]/play/page.tsx");

  assert.match(route, /passageCount:\s*1/);
  assert.match(route, /questionsPerPassage:\s*sessionLength/);
  assert.match(prompts, /one substantial passage with several questions/);
  assert.match(prompts, /return exactly one passage with \$\{totalQuestionTarget\} questions/);
  assert.doesNotMatch(questPage, /guided_reading/);
  assert.doesNotMatch(questPage, /Start Guided Reading/);
  assert.doesNotMatch(playPage, /guidedReadingMode/);
  assert.doesNotMatch(playPage, /Evidence Sparks/);
});

test("current product surface only enables reading comprehension and writing", () => {
  const config = read("lib/productConfig.ts");
  const home = read("app/home/page.tsx");
  const map = read("app/map/page.tsx");
  const questGenerate = read("app/api/quest/generate/route.ts");
  const examCreate = read("app/api/exam/create/route.ts");

  assert.match(config, /"RC"/);
  assert.match(config, /"CIIW"/);
  assert.match(config, /ENABLED_TOURNAMENT_SECTIONS/);
  assert.match(home, /isQuestRegionEnabled/);
  assert.match(map, /isQuestRegionEnabled/);
  assert.doesNotMatch(home, /Your Next Best Move/);
  assert.doesNotMatch(home, /Ask the Oracle/);
  assert.match(questGenerate, /isLearningSubjectEnabled/);
  assert.match(questGenerate, /not enabled in the current design/);
  assert.match(examCreate, /isTournamentSectionEnabled/);
  assert.match(examCreate, /Disabled tournament section/);
});

test("home navigation and enabled quest cards hide oracle and align RC/CW stars", () => {
  const home = read("app/home/page.tsx");
  const nav = read("components/layout/GameNav.tsx");

  assert.doesNotMatch(nav, /href: "\/oracle"/);
  assert.match(home, /id: "Lake of Reflection"[\s\S]*?difficulty: "⭐⭐⭐⭐⭐"/);
  assert.match(home, /id: "Workshop of Runes"[\s\S]*?difficulty: "⭐⭐⭐⭐⭐"/);
  assert.doesNotMatch(home, /href="\/oracle"/);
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
  assert.match(dashboard, /subjectRows/);
  assert.match(dashboard, /knowledgePointRows/);
  assert.match(reportPage, /CompactQuestStatisticsTable/);
  assert.match(reportPage, /Completed Quests/);
  assert.match(reportPage, /Questions/);
  assert.match(reportPage, /Accuracy/);
  assert.doesNotMatch(reportPage, /Average Accuracy Rate/);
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

test("RC visual stimuli use structured renderable data instead of fake image placeholders", () => {
  const prompts = read("lib/prompts/mcq.ts");
  const route = read("app/api/quest/generate/route.ts");
  const preflight = read("lib/questionPreflight.ts");
  const playPage = read("app/quest/[region]/play/page.tsx");
  const renderer = read("components/game/StructuredVisual.tsx");

  assert.match(prompts, /structuredVisual/);
  assert.match(prompts, /data_table \| bar_chart \| timeline \| opinion_grid/);
  assert.match(prompts, /Do not use image URLs/);
  assert.match(route, /"structuredVisual"/);
  assert.match(preflight, /structuredVisual:\s*isRecord/);
  assert.match(playPage, /StructuredVisual/);
  assert.match(playPage, /current\.question\.structuredVisual/);
  assert.match(renderer, /type StructuredVisualData/);
  assert.match(renderer, /data_table/);
  assert.match(renderer, /bar_chart/);
  assert.match(renderer, /timeline/);
  assert.match(renderer, /opinion_grid/);
});

test("quest review preserves structured RC visual stimuli for evidence review", () => {
  const reviewBuilder = read("lib/questReview.ts");
  const reviewTypes = read("types/game.ts");
  const reviewCards = read("components/quest/QuestReviewCards.tsx");

  assert.match(reviewBuilder, /visualDataJson/);
  assert.match(reviewBuilder, /structuredVisual/);
  assert.match(reviewTypes, /structuredVisual\?: unknown/);
  assert.match(reviewCards, /StructuredVisual/);
  assert.match(reviewCards, /item\.structuredVisual/);
});

test("RC reading stimuli preserve source notes through practice and review", () => {
  const prompts = read("lib/prompts/mcq.ts");
  const route = read("app/api/quest/generate/route.ts");
  const preflight = read("lib/questionPreflight.ts");
  const playPage = read("app/quest/[region]/play/page.tsx");
  const reviewBuilder = read("lib/questReview.ts");
  const reviewTypes = read("types/game.ts");
  const reviewCards = read("components/quest/QuestReviewCards.tsx");

  assert.match(prompts, /sourceNote/);
  assert.match(prompts, /Do not invent a publisher/);
  assert.match(route, /"sourceNote"/);
  assert.match(route, /\bsourceNote\b/);
  assert.match(preflight, /sourceNote/);
  assert.match(playPage, /current\.question\.sourceNote/);
  assert.match(reviewBuilder, /sourceNote: getOptionalString/);
  assert.match(reviewTypes, /sourceNote\?: string \| null/);
  assert.match(reviewCards, /item\.sourceNote/);
});

test("RC generation avoids incompatible single-passage skill mixes", () => {
  const prompts = read("lib/prompts/mcq.ts");
  const route = read("app/api/quest/generate/route.ts");

  assert.match(route, /normalizeRcKnowledgePointMix/);
  assert.match(route, /selectedCodes\.has\("RC-06"\)/);
  assert.match(route, /selectedCodes\.has\("RC-09"\)/);
  assert.match(prompts, /RC STIMULUS COMPATIBILITY/);
  assert.match(prompts, /Do not label a cartoon-message, signpost, caption, or scene-structure question as RC-06/);
  assert.match(prompts, /Do not use a cartoon stimulus for this set/);
});

test("text generation uses Anthropic instead of Google or OpenAI", () => {
  const gemini = read("lib/gemini.ts");
  const questRoute = read("app/api/quest/generate/route.ts");
  const settingsRoute = read("app/api/settings/route.ts");
  const writingScene = read("app/api/writing/scene/route.ts");

  assert.match(gemini, /@anthropic-ai\/sdk/);
  assert.match(gemini, /ANTHROPIC_API_KEY/);
  assert.match(gemini, /ANTHROPIC_TEXT_MODEL/);
  assert.match(gemini, /client\.messages\.create/);
  assert.doesNotMatch(gemini, /@google\/generative-ai/);
  assert.doesNotMatch(gemini, /OpenAI/);
  assert.match(questRoute, /chatFlash as chat/);
  assert.match(settingsRoute, /anthropic/);
  assert.match(settingsRoute, /chatAnthropic/);
  assert.match(writingScene, /@\/lib\/gemini/);
  assert.doesNotMatch(writingScene, /generateSceneImage/);
  assert.doesNotMatch(writingScene, /chatOpenAI/);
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

test("quest QR generation has distinct factories for advanced QR topics", () => {
  const generator = read("lib/qr/generateQRQuestions.ts");

  assert.match(generator, /const chartFactory/);
  assert.match(generator, /const moneyFactory/);
  assert.match(generator, /const symmetryFactory/);
  assert.match(generator, /const multiStepFactory/);
  assert.match(generator, /const scienceFactory/);
  assert.match(generator, /"QR-09": chartFactory/);
  assert.match(generator, /"QR-11": moneyFactory/);
  assert.match(generator, /"QR-14": symmetryFactory/);
  assert.match(generator, /"QR-15": multiStepFactory/);
  assert.match(generator, /"QR-16": scienceFactory/);
});

test("quest AR and QR generation raises effective practice difficulty", () => {
  const qr = read("lib/qr/generateQRQuestions.ts");
  const ar = read("lib/ar/generateARQuestions.ts");

  assert.match(qr, /function effectiveQRDifficulty/);
  assert.match(qr, /requested === "Apprentice"\) return "Journeyman"/);
  assert.match(qr, /requested === "Journeyman"\) return "Archmage"/);
  assert.match(qr, /questionIndex % 5 === 4 \? "Archmage" : "Journeyman"/);
  assert.match(ar, /function effectiveARDifficulty/);
  assert.match(ar, /requested === "Apprentice"\) return "Journeyman"/);
  assert.match(ar, /requested === "Journeyman"\) return "Archmage"/);
  assert.match(ar, /questionIndex % 5 === 4 \? "Archmage" : "Journeyman"/);
});
