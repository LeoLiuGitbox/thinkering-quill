# RC / WR Product Execution Plan

Source requirements:

- `docs/product/rc_wr_user_requirements.md`
- `docs/reference/RC.md`
- `docs/reference/WR.md`

## 1. Goal

Redesign the active Reading Comprehension and Written Expression product experience around realistic ASET preparation while keeping the existing module framework:

- RC remains reading practice, review, timing, and tournament.
- WR remains micro skill drill, guided writing, full writing task.
- Tournament remains the exam-style transfer check.
- Magical progression remains outside the active learning surface.

This plan is a product/design execution plan, not a code implementation plan.

## 2. Execution Principles

1. Preserve the module frame.
   Do not reopen QR/AR, redesign the whole world map, or create a new top-level subject model.

2. Make daily learning transferable.
   RC and WR task screens should feel like realistic study or exam preparation, not a separate fantasy game activity.

3. Build quality gates before volume.
   RC must have verified answers before scaling question generation. WR must have clear target skills before scaling writing activities.

4. Separate learning from simulation.
   Learning mode can provide examples, hints, scaffolds, and revision. Exam simulation mode removes support and tests transfer.

5. Reward improvement, not decoration.
   Progress, badges, and story rewards should celebrate evidence use, revision, skill mastery, and timed transfer.

## 3. Phase 0: Alignment And Scope Lock

### Objective

Confirm the product direction before design or engineering begins.

### Decisions To Lock

- RC should use real-world source material as the preferred foundation.
- RC generated questions require self-verifying explanations.
- WR Guided Writing is exemplar-led and skill-targeted.
- Learning mode uses realistic study surfaces.
- Magical framing is outside the active task.
- Parent dashboard focuses on diagnosis and next drill, not only scores.

### Deliverables

- Approved `rc_wr_user_requirements.md`.
- Explicit answer to open taxonomy decision:
  - keep current 6 RC codes with secondary tags, or
  - expand RC taxonomy into the fuller ASET-informed set.
- Explicit answer to WR genre decision:
  - genre selected at mode start, or
  - genre selected inside each writing activity.

### Exit Criteria

- No unresolved disagreement about realistic learning versus fantasy task UI.
- No unresolved disagreement about RC answer verification being mandatory.
- No unresolved disagreement about WR exemplar-led Guided Writing.

## 4. Phase 1: Information Architecture And UX Model

### Objective

Define how the user moves through RC and WR without changing the module framework.

### RC UX Requirements

Design these RC surfaces:

- RC practice start
- Reading stimulus view
- Question and answer view
- Evidence review view
- Missed-question review
- Timed set view
- Post-session diagnostic summary

RC learning mode should include support such as evidence review and explanations. RC exam simulation should remove support until completion.

### WR UX Requirements

Design these WR surfaces:

- Writing mode selection
- Target skill selection or recommendation
- Exemplar-led lesson view
- Student attempt view
- Revision instruction view
- Draft comparison view
- Full 25-minute writing task view
- Post-session skill summary

WR learning mode should support examples, scaffolds, and revision. WR exam simulation should behave like a clean prompt and writing workspace.

### Parent UX Requirements

Design summary views for:

- RC weakest text types
- RC weakest skills
- RC timing trend
- RC evidence / inference problems
- WR target skill progress
- WR revision history
- WR full-task rubric trend
- Recommended next drill

### Exit Criteria

- Every RC and WR user requirement maps to at least one surface.
- Active work surfaces are visually realistic and low-noise.
- Magical elements are limited to navigation, progress, and completion.

## 5. Phase 2: RC Content And Quality System

### Objective

Define the RC content pipeline before increasing content volume.

### Content Source Model

RC source material should be classified as:

- public-domain source
- licensed source
- manually curated link
- public factual source or dataset
- AI-adapted source summary
- fully generated fallback

Preferred order:

1. Public or licensed real-world source
2. Public factual source or dataset
3. Manually curated link with adapted original passage
4. AI-generated fallback only when source quality is insufficient

### RC Stimulus Requirements

Each RC stimulus set should include:

- text type
- source metadata
- adapted passage or visual stimulus
- reading level estimate
- skill coverage
- question list
- answer key
- evidence references
- distractor explanations
- verification status

### RC Self-Verification Gate

Each question must pass:

- correct answer exists
- evidence is concrete
- evidence supports the answer directly
- every distractor has a defensible wrongness reason
- no second answer is reasonably defensible
- no outside knowledge is required unless supplied
- question wording matches the explanation
- difficulty is appropriate and not trick-based

### Exit Criteria

- RC content cannot be treated as tournament-grade until it passes verification.
- Review can explain why the correct answer is correct and why each distractor fails.
- Parent or tutor can audit the marking reason without guessing the system's intent.

## 6. Phase 3: WR Guided Writing System

### Objective

Turn WR coaching into a repeatable skill-training system.

### Guided Writing Lesson Pattern

Every target skill lesson should follow this pattern:

1. Target skill
2. Success condition
3. Good example
4. Why it works
5. Weak or flat contrast
6. Spot the difference
7. Try the move
8. One revision instruction
9. Rewrite
10. Before/after comparison
11. Skill progress update

### Initial Target Skill Set

Start with a small but complete set:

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

Persuasive/discussion-specific skills such as counter-argument and discussion balance can follow after the core Guided Writing loop is stable.

### Difficulty Bands

Each lesson should be available in:

- Supported: choose, sort, complete, or rewrite with scaffolds.
- Guided: produce a short original response with visible steps.
- Independent: produce without sentence starters on one target skill.
- Transfer: use the skill inside a longer guided or full task.

### Exit Criteria

- A child can complete a Guided Writing lesson in 10-15 minutes.
- The child sees what good looks like before writing.
- The child rewrites once before the session counts as complete.
- Success is based on the target skill, not the whole piece being perfect.

## 7. Phase 4: Realistic Learning Interface

### Objective

Reduce transfer cost by making daily learning surfaces resemble realistic study materials.

### Design Direction

Core task screens should use:

- plain reading layout
- plain prompt layout
- clear typography
- minimal decoration
- visible question numbers
- clear answer states
- calm timers
- practical coaching language
- review panels that look like study notes

Core task screens should avoid:

- fantasy terminology inside instructions
- animated interruptions
- reward popups during work
- decorative frames that reduce readability
- game-like language for answer selection or writing revision

### Reward Placement

Rewards may appear:

- before the session as motivation
- after the session as completion feedback
- in profile progress
- in parent progress summaries

Rewards should not appear:

- while the child is reading a passage
- while answering MCQs
- while writing a timed response
- while revising a sentence or paragraph
- while reviewing evidence

### Exit Criteria

- A child practising daily RC/WR is building the same habits needed in exam-style practice.
- The task interface does not feel like a different activity from real test preparation.
- The product still keeps long-term motivation through external progress systems.

## 8. Phase 5: Tournament And Exam Simulation

### Objective

Use Tournament as the transfer check, not the teaching layer.

### RC Simulation

RC simulation should include:

- mixed text types
- official-style pacing
- question navigator
- answered / unanswered / flagged / skipped states
- no hints
- no live correctness
- post-section review only

### WR Simulation

WR simulation should include:

- image, text, or mixed prompt
- limited planning space
- 25-minute timer
- plain writing workspace
- no live coaching
- no live scoring
- post-task review only

### Exit Criteria

- Tournament tests whether learning transfers under pressure.
- Post-tournament recommendations link back to RC drills or WR Guided Writing target skills.
- Tournament results are not presented as predicted ASET results.

## 9. Phase 6: Parent Diagnostic Layer

### Objective

Give parents a clear view of what to practise next.

### RC Parent Summary

Show:

- strongest and weakest text types
- strongest and weakest skills
- timing trend
- evidence quality
- inference and tone errors
- visual literacy gaps
- recommended next drill

### WR Parent Summary

Show:

- target skills practised
- draft and revision evidence
- prompt relevance trend
- idea originality trend
- structure trend
- full-task rubric trend when available
- recommended next drill

### Exit Criteria

- Parent can identify the next useful practice activity in under one minute.
- Parent can see evidence of progress, not only scores.
- Parent dashboard avoids claiming official score prediction.

## 10. Release Slices

### Slice 1: Requirements-Accurate Foundation

Build the minimum complete product behavior:

- realistic RC practice surface
- RC skill and text-type tagging
- verified RC answer explanation schema
- WR Guided Writing target skill lessons for 3 skills
- draft v1 / revision / draft v2 loop
- simple post-session next drill recommendation

Recommended first WR skills:

- Prompt unpacking
- Show, not tell
- Revision move

### Slice 2: Transfer And Review

Add:

- RC timed sets
- RC missed-question error log
- WR full 25-minute task
- WR 7-dimension full-task review
- before/after writing comparison
- parent diagnostic summary

### Slice 3: Real-World Content Scale

Add:

- source metadata workflow
- real-world article adaptation process
- visual stimulus support
- viewpoint sets
- maps / charts / timelines
- stricter RC verification gate

### Slice 4: Exam Simulation Polish

Add:

- full RC 35-question / 35-minute simulation
- WR 25-minute exam simulation
- tournament post-review links
- no-feedback timed mode
- final readiness summary without score prediction

## 11. Validation Plan

### Child Validation

Observe whether the child can:

- understand what to do without parent explanation
- complete a Guided Writing lesson in 10-15 minutes
- explain why an RC answer is supported
- revise one piece of writing meaningfully
- tolerate timed practice without UI confusion

### Parent Validation

Ask whether the parent can:

- understand the child's weakest RC skill
- understand the child's weakest WR skill
- identify the next practice activity
- see evidence of improvement
- distinguish learning sessions from exam simulation

### Content Quality Validation

Audit RC questions for:

- concrete evidence
- single defensible answer
- clear distractor explanations
- no outside-knowledge dependency
- no mismatch between wording and explanation

Audit WR lessons for:

- short exemplar
- weak contrast
- clear success condition
- one target skill
- one revision action
- visible before/after improvement

## 12. Risks And Mitigations

| Risk | Why It Matters | Mitigation |
|---|---|---|
| UI remains too game-like | High transfer cost to real exam | Keep core work surfaces plain and realistic |
| RC questions have ambiguous answers | Causes unfair marking and parent distrust | Require self-verification before use |
| Real-world sources create copyright risk | Cannot safely copy articles | Adapt into original passages and store source metadata |
| WR becomes full-essay-only | Too hard and discouraging for children | Keep daily work skill-targeted and short |
| WR examples become copy targets | Encourages memorisation | Teach the writing move, not the content |
| Parent sees too much data | Diagnostics become unusable | Show one next recommended drill per module |
| Tournament becomes teaching mode | Reduces exam realism | No hints or live feedback during simulation |

## 13. Final Readiness Checklist

- RC uses realistic source-informed materials.
- RC questions have self-verifying explanations.
- WR Guided Writing uses exemplar-led target skills.
- WR difficulty bands support gradual growth.
- Daily task surfaces look like real study, not game screens.
- Rewards are outside active work.
- Tournament tests transfer under timed conditions.
- Parent dashboard gives next-step diagnosis.
- No feature claims official ASET score prediction.
