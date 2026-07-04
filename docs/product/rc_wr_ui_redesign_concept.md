# RC / WR UI Redesign Concept

Status: design proposal for review

## 1. Product Direction

Thinkering Quill should move from a broad child-fantasy learning world to a focused preparation workspace for Reading Comprehension and Writing.

The learner is no longer framed as an apprentice doing quests. The learner is a growing, capable mage using disciplined reading and writing to solve real-world problems. Magic is an identity and progression layer, not the language of the active task.

Core product promise:

- Read real-world material with precision.
- Infer, justify, and review under ASET-style timing.
- Improve writing one skill at a time.
- Record visible progress and recommend the next step from evidence.

## 2. Experience Principles

1. Mature mage, real-world work.
   The visual tone should feel like a quiet mage's study, research desk, and exam workspace. Avoid cartoon fantasy, apprentice language, and reward interruptions during active work.

2. Reading and writing only.
   The active navigation should lead to Reading Simulation, Writing Skills, Progress, and Parent Review. QR and AR stay out of the current product surface.

3. Learning mode and simulation mode stay separate.
   Learning mode can show examples, scaffolds, evidence checks, revision instructions, and progress. Simulation mode should be timed, quiet, and free of live correctness feedback.

4. The work surface must be realistic.
   Passages, questions, writing prompts, draft editors, timers, and review panels should resemble serious preparation tools. Magical identity can appear in the shell, nav, rank, badges, and completion moments.

5. Progress must be narrow and actionable.
   The app should recommend the next activity from recent evidence: missed RC skill, weak evidence quality, writing target skill, revision follow-through, or full-task transfer.

## 3. App Information Architecture

Recommended primary navigation:

- Mage Workspace
- Reading Simulation
- Writing Skill Forge
- Progress
- Parent Review
- Settings

Deprecated or hidden from active nav:

- QR quest regions
- AR quest regions
- Oracle as a primary task entry
- Fantasy map as the main learning entry

The world map may remain as an optional progress or identity screen, but the default post-login route should become the Mage Workspace.

## 4. Screen Concepts

### 4.1 Mage Workspace

Purpose:
Give the student one clear next action across RC and WR.

Primary areas:

- Reading Simulation entry
- Writing Skill Forge entry
- Today's recommended step
- Reading progress: inference under timing, evidence quality, visual literacy
- Writing progress: prompt threading, revision streak, next target skill
- Recent improvement evidence

Interaction:

- One primary recommended task should be obvious.
- Student can still choose Reading or Writing manually.
- Progress should show direction and evidence, not a predicted ASET score.

Tone:

- "True Mage" or "Mage" is acceptable as identity language.
- Avoid "apprentice", "quest", "conquer", "summon", and similar words in task actions.

### 4.2 Reading Simulation

Purpose:
Train ASET-style comprehension using realistic source-informed stimulus sets.

Layout:

- Left: reading stimulus, adapted article, visual data, table, timeline, or grouped viewpoints.
- Right: MCQ question panel.
- Top: timer, question navigator, flag, finish section.
- Bottom or side: skill tags and review state.

Question style:

- Prioritize inference, author purpose, viewpoint, structure, tone, visual reasoning, and evidence quality.
- Literal retrieval can exist, but should not dominate.
- Questions should require judgement from text evidence rather than keyword hunting.

Content source model:

- Prefer public, licensed, public-domain, or curated real-world sources.
- Adapt into original age-appropriate ASET-style stimulus sets.
- Store source metadata internally.
- Do not copy articles verbatim unless rights allow it.

Required question metadata:

- text type
- source metadata
- skill tag
- difficulty
- correct answer
- exact evidence reference
- judgement reason
- distractor reasons
- ambiguity check
- outside-knowledge check
- verification status

Learning mode:

- Can show evidence check and judgement reason after answering.
- Can ask the student to select evidence.

Simulation mode:

- No live correctness.
- No hints.
- Review only after section completion.

### 4.3 Writing Skill Forge

Purpose:
Improve ASET-style writing one skill at a time.

Core loop:

1. Choose or receive target skill.
2. See success condition.
3. Study strong example.
4. Study weak contrast.
5. Try the move.
6. Receive one strength, one priority issue, one revision instruction.
7. Rewrite immediately.
8. Store draft v1, feedback, draft v2, and skill progress.
9. Recommend next skill.

Initial target skills:

- Prompt unpacking
- Angle generation
- Prompt threading
- Spine planning
- Opening hook
- Turning point
- Ending resolution
- Show, not tell
- Voice and tone
- TEEL paragraph
- Revision move

Interface layout:

- Left: target skill lesson, success condition, strong example, weak contrast, why it works.
- Center: prompt and writing editor.
- Right: coach feedback, before/after comparison, skill progress, next recommended skill.

Full task mode:

- 25-minute ASET-style writing workspace.
- Prompt may be image, text, or both.
- No live coaching during the attempt.
- Review after completion using background criteria without claiming official marking.

## 5. Visual Design System Direction

Visual metaphor:
Mature mage's study plus exam workspace.

Palette:

- Deep ink navy for shell and navigation.
- Parchment white or neutral white for reading and writing surfaces.
- Brass gold for separators and identity accents.
- Muted teal for reading and evidence.
- Restrained ember red for writing and revision.
- Soft green for improvement.

Avoid:

- Purple-heavy fantasy gradients.
- Cartoon spell effects.
- Decorative orbs.
- Over-framed nested cards.
- Bright child-game colors.
- Dense bento dashboards.

Typography:

- Serif display for brand and major screen titles.
- Highly readable serif or neutral text face for passages and writing drafts.
- Crisp sans for labels, controls, timers, navigation, and status.

Component model:

- App shell with slim left navigation.
- Large open work surfaces.
- Panels only where they support task separation.
- Evidence and feedback blocks with restrained borders.
- Buttons with clear verbs and stable dimensions.
- Icons should be functional: home, book, pen, chart, parent review, flag, timer, save.

## 6. System Design Implications

### Reading Data Model Additions

The existing `QuestQuestion` / `ExamQuestion` records should support or derive:

- source title
- source type
- source URL or citation note
- adaptation note
- text type
- stimulus type
- verification status
- evidence references
- distractor explanations
- ambiguity check result
- outside-knowledge check result
- likely error type after attempt

Some of this can initially live in `visualDataJson` or structured metadata, but a future migration should split stable fields if reporting depends on them.

### Writing Data Model Use

The existing `WritingSession` and `WritingSkillProgress` direction is correct. The UI should treat these as first-class:

- target skill
- success condition
- lesson payload
- draft v1
- revision instruction
- draft v2
- revision completion
- skill progress delta
- next recommendation

### Recommendation Engine

The next-step recommendation should rank:

1. Recent missed RC skills under timing.
2. Low evidence quality or weak judgement explanation.
3. WR target skills with repeated weakness.
4. Missing revision follow-through.
5. Transfer readiness into timed simulation.

The recommendation should output one next task, not a long menu.

## 7. Rollout Slices

### Slice 1: UI Shell And IA

- Replace default home with Mage Workspace.
- Hide inactive QR/AR from active nav.
- Rename active task language away from quest/apprentice wording.
- Introduce Reading Simulation and Writing Skill Forge labels.

### Slice 2: Reading Simulation Surface

- Two-pane reading and question workspace.
- Timer, question navigator, flagging, finish section.
- Evidence check and judgement reason in learning mode.
- Post-session review emphasizing inference, evidence, and error type.

### Slice 3: Writing Skill Forge Surface

- Target skill lesson screen.
- Strong example / weak contrast / try the move.
- Draft v1 -> feedback -> draft v2 loop.
- Before/after comparison and next skill recommendation.

### Slice 4: Content And Verification Quality

- Real-world source metadata workflow.
- RC verification status gate.
- Better RC tags beyond the current six coarse codes.
- Parent review summarizing RC evidence quality and WR revision progress.

## 8. Open Decisions

1. Should the default route after login be Mage Workspace instead of Home / Archive Hall?
2. Should `Lake of Reflection` and `Workshop of Runes` remain visible as secondary names, or should user-facing task labels become only Reading Simulation and Writing Skill Forge?
3. Should RC keep six primary codes with secondary tags, or migrate to the fuller ASET-informed skill taxonomy?
4. Should Writing Skill Forge start with only three skills for release, or expose the full target-skill map immediately?
5. Should real-world source collection be manual-curated first, or AI-assisted with human review?

