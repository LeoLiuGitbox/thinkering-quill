# RC / WR User Requirements

Source references:

- `docs/reference/RC.md`
- `docs/reference/WR.md`
- Existing product frame: `docs/product/thinkering_quill_prd.md`

## 1. Purpose

This document redesigns the user requirements for the active Reading Comprehension (RC) and Written Expression / Communicating Ideas in Writing (WR / CIIW) modules.

It does not change the product's module framework:

- RC remains an exam-focused reading practice loop built around passages, questions, evidence, timing, review, and progression.
- WR remains a writing coaching system built around skill drills, guided writing, staged full tasks, revision, and progress tracking.
- Tournament remains the timed RC + WR exam-style mode.
- QR and AR remain outside the active product surface.

This document clarifies user needs before implementation. It is not an engineering task list.

## 2. Product Problem

Year 5 students preparing for WA ASET need to improve two high-leverage skills:

- Reading: answer varied official-style comprehension questions accurately under a 35-question / 35-minute pace.
- Writing: produce original, prompt-centered, coherent writing under a 25-minute limit.

The current product frame already has RC and WR zones, but the updated reference knowledge shows that user needs are more specific than "do reading questions" and "write an essay":

- RC users need evidence-based reasoning, text-type switching, visual literacy, timing control, and error diagnosis.
- WR users need prompt unpacking, idea generation, structure, voice, revision, and periodic official-style full responses.

The redesigned requirements should therefore make the product teach process, not only collect answers.

## 3. Target Users

### Primary User: Year 5 Student

Needs:

- Understand what to do next without parent explanation.
- Practise in short sessions without feeling punished by mistakes.
- Learn how to find evidence, infer meaning, and manage time.
- Build writing through small, achievable steps rather than only full essays.
- See visible progress without the learning interface feeling disconnected from real exam practice.

### Secondary User: Parent / Coach

Needs:

- Know whether practice is improving real exam-relevant skills.
- See which subskills are weak.
- Avoid over-coaching or relying on misleading single scores.
- Get concrete next-step recommendations, not vague AI summaries.
- Review evidence of progress across attempts, drafts, and revisions.

## 4. Guiding Principles

1. Keep the modules familiar.
   RC remains question-based. WR remains coaching-based. Do not introduce a new top-level subject model.

2. Train the process behind the answer.
   RC should ask for evidence and error reasons. WR should ask for planning, revision, and prompt connection.

3. Align the core learning experience with ASET.
   Official timing, question mix, scoring priorities, layouts, and review habits matter. Narrative and rewards should support motivation outside the task, not reshape the task itself.

4. Diagnose narrowly, drill narrowly, retest under timing.
   The user should move from broad performance to specific weak skills, then back into timed practice.

5. Avoid false precision.
   The app should not claim to predict actual ASET results or replace official human writing marking.

## 4a. Product Decisions From Requirements Discussion

These decisions are now considered stable product direction for RC and WR:

- RC source material should be grounded in real-world reading sources where possible, then adapted into original, age-appropriate, ASET-style stimulus sets.
- RC answer explanations must be self-verifying: each answer needs concrete evidence, judgement rationale, distractor reasons, and ambiguity checks before the question is accepted.
- WR daily coaching should be built around target skills, not broad essay scoring.
- WR Guided Writing should use exemplar-led learning: a good example, a weak contrast, a short explanation, student imitation, and immediate revision.
- WR difficulty should stay in a child-appropriate challenge zone: small output, visible success condition, scaffolds that can be removed gradually, and strong achievement feedback when the child improves.
- RC and WR learning surfaces should look like realistic study and test-preparation workspaces, not fantasy game screens.
- The magical world remains as an outer motivation layer: navigation, progress, badges, completion screens, and long-term identity. It should not change how reading, writing, evidence, timing, or feedback work.

## 5. Reading Comprehension User Requirements

### RC Goal

As a student, I want to practise official-style reading questions across varied text types, learn how to prove my answers from the text or visual, and build enough pacing control to complete a 35-question paper confidently.

### RC Text Coverage

The system should support practice across:

- Literary / narrative passages
- Nonfiction articles
- Poetry
- Drama or dialogue-style texts
- Interviews
- Historical and autobiographical texts
- Cartoons and visual texts
- Diagrams, tables, charts, maps, data figures, and timelines
- Short opinion sets or grouped viewpoints
- Proverbs, idioms, and figurative language

### RC Source Material Requirements

RC materials should preferably be grounded in real-world reading sources rather than fully invented from scratch, especially for nonfiction, science, current issues, charts, maps, timelines, and opinion sets.

However, the product should not simply copy articles into the app. Source material should be transformed into original, age-appropriate, ASET-style stimulus sets.

Requirements:

- Use real-world articles, public information, datasets, maps, or diagrams as source inspiration where possible.
- Adapt source material into original passages or stimulus sets unless the source is public domain, licensed, or otherwise safe to reproduce.
- Preserve the real-world structure, vocabulary density, tone, factual logic, and information relationships that make authentic reading valuable.
- Remove unsuitable content, advertising, irrelevant context, excessive length, and age-inappropriate material.
- Keep internal source metadata for traceability.
- Make each adapted passage suitable for defensible MCQ questions with clear evidence.
- Avoid using AI-generated passages that feel too smooth, generic, or obviously worksheet-like when a real-world source can provide better texture.

### RC Skill Coverage

RC practice should be tagged and reviewable by skill:

- Literal retrieval
- Inference and implied meaning
- Tone and author attitude
- Vocabulary in context
- Main idea and author's purpose
- Text structure and paragraph function
- Viewpoint comparison
- Visual literacy
- Figurative language
- Punctuation meaning and tone
- Proverbs / idioms
- Time and answer management

### RC Practice Experience Requirements

1. The student can start a normal passage-based RC practice session.
2. The student sees a passage or stimulus set with multiple-choice questions.
3. The system supports a "question first" reading strategy.
4. Each question can be answered with normal MCQ interaction.
5. For learning modes, the student can identify or review the evidence phrase, sentence, row, label, or visual detail that supports the answer.
6. Feedback explains why the correct answer is supported and why common distractors fail.
7. The system records error type, not only correct/incorrect.
8. The student can practise short, targeted drills for weak subskills.
9. The student can complete timed sets that approximate the ASET pace of one minute per question.
10. The system encourages guessing rather than leaving blanks near time expiry in exam-style modes.

### RC Answer Explanation And Self-Verification Requirements

Every RC question must include a self-verification process before it is accepted into practice or tournament use. The goal is to prevent wrong keys, ambiguous answers, unsupported explanations, and unfair marking.

For each question, the system should require:

- Correct answer key.
- Question skill tag and text-type tag.
- Exact evidence reference: phrase, sentence, paragraph, row, label, chart feature, map feature, or visual detail.
- Judgement reason: why the evidence proves the correct answer.
- Distractor reasons: why each wrong option is wrong, unsupported, too broad, too narrow, contradicted, half-true, outside-text, or tone-mismatched.
- Ambiguity check: whether more than one option could reasonably be defended from the text.
- Outside-knowledge check: whether the answer depends on information not present in the passage or stimulus.
- Wording check: whether the question asks exactly what the explanation answers.
- Difficulty check: whether the question difficulty matches the intended level and does not rely on trick wording.

The generated explanation should be written as a judgement rationale, not just a friendly hint. It must make the marking basis explicit enough that a parent, tutor, or future reviewer can audit it.

Acceptance rules:

- If two options can be supported by the text, the question must be revised or rejected.
- If the explanation cannot cite concrete evidence, the question must be revised or rejected.
- If a distractor is wrong only because of hidden assumptions, the question must be revised.
- If the correct answer requires outside knowledge, the question must be revised unless the question explicitly provides that knowledge.
- If the passage wording and explanation do not match, the question must be revised.

### RC Error Diagnosis Requirements

For missed or uncertain questions, the product should be able to classify errors into:

- Misread keyword
- Weak inference
- Tone or attitude mistake
- Vocabulary-in-context mistake
- Ignored label, figure, scale, map, or chart detail
- Outside knowledge used instead of text evidence
- Distractor chosen because it was half-true
- Rushed due to timing
- Answer navigation / skipped-question issue

### RC Review Requirements

After RC practice, the student and parent should be able to see:

- Raw accuracy
- Time used
- Guessed or flagged items
- Weakest subskills
- Text types that caused problems
- Evidence quality, where applicable
- Recommended next drill

Review should not be only a score reveal. It should answer: "What fooled me, and what should I practise next?"

### RC Acceptance Criteria

RC requirements are satisfied when:

- A student can practise across prose, nonfiction, visual, and multi-source reading formats.
- Each generated or selected question has a skill tag and text-type tag.
- Each RC question has a verified answer key, concrete evidence reference, judgement reason, and distractor explanations.
- Review can distinguish at least answer correctness, skill weakness, evidence/rationale, and likely error type.
- Timed RC practice supports official-style pacing.
- Tournament RC can preserve exam conditions by withholding feedback until the section is complete.
- Parent review can identify top weaknesses without reading every question manually.

## 6. Written Expression User Requirements

### WR Goal

As a student, I want to learn how to turn a prompt into an original, focused piece of writing by practising small writing skills, receiving one clear revision instruction, rewriting immediately, and occasionally completing full 25-minute ASET-style tasks.

### WR Mode Coverage

The module framework remains:

- Micro skill drill
- Guided writing
- Full writing task

These modes should cover both:

- Narrative writing
- Persuasive / discussion writing

ASET allows any genre, but the training system should explicitly teach the high-frequency structures students need most.

### WR Skill Coverage

WR practice should be tagged and reviewable by skill:

- Prompt interpretation
- Prompt relevance / prompt threading
- Idea generation
- Angle selection
- Narrative structure
- Main event / turning point
- Opening and ending
- Character focus
- Show, not tell
- Tone and voice
- Persuasive stance
- TEEL argument development
- Evidence and examples
- Counter-argument and reorientation
- Discussion balance
- Organisation and coherence
- Sentence clarity and language control
- Revision and final polish

### WR Practice Experience Requirements

1. The student can choose or be assigned a writing mode.
2. The student sees a clear target skill for the session.
3. The system shows a short example or contrast when useful.
4. The student completes a small writing action, not always a full essay.
5. Feedback gives one strength, one priority issue, and one revision instruction.
6. The student rewrites immediately.
7. The system stores both original and revised drafts.
8. Progress updates are tied to the target writing skill.
9. Full writing tasks use ASET-style timing: 25 minutes including planning and review.
10. Full task review uses the official ASET criteria as a background rubric, without pretending to be official marking.

### WR ASET-Specific Requirements

The module should support official ASET writing realities:

- Prompt may be image, text, or both.
- Student may choose any form or genre.
- Prompt relevance is the gatekeeper criterion.
- The response must be original and impromptu.
- Memorized or forced responses are high-risk.
- Spelling, grammar, punctuation, and neatness matter less than idea quality if the response is readable.
- A title is optional.
- Length is not itself a criterion, though very short responses may not show enough ability.
- An unfinished piece can still be meaningful if the idea is clear and prompt-centered.

### WR Coaching Requirements

The writing coach should help students:

- Unpack the prompt literally and symbolically.
- Generate at least three possible angles before selecting one.
- Build a short spine plan: setup, turn, effect.
- Keep the prompt central in opening, middle, and ending.
- Choose a form that fits the idea.
- Improve a weak sentence or paragraph through revision.
- Compare before and after versions.
- Practise voice and tone deliberately.
- Avoid overusing fancy vocabulary at the cost of clarity.

### Guided Writing Target Skills / Guided Writing 训练目标技能

Guided Writing should convert the daily coaching judgement standard into small target skills. Each session should focus on one skill only, with a visible success condition the child can understand.

Target skills:

| Target skill | Child-facing task | Success condition |
|---|---|---|
| Prompt unpacking | Say what the prompt shows, what it might mean, and what could happen because of it | The idea clearly comes from the prompt, not from a memorized story |
| Angle generation | Create 3 possible story or argument directions, then choose the strongest | The chosen idea is not only the first obvious answer |
| Prompt threading | Place the prompt in the opening, turning point, and ending | The prompt remains necessary throughout the piece |
| Spine planning | Build a 3-part plan: setup, turn, effect | The writing has a clear direction before drafting |
| Opening hook | Write only the first 3-5 sentences | The opening establishes place, mood, character, or problem quickly |
| Main event / turning point | Write only the moment where something changes | The reader can identify what changed and why it matters |
| Ending resolution | Write only the final 3-5 sentences | The ending grows from the main event and does not add random new material |
| Show, not tell | Rewrite one flat sentence or paragraph using action, senses, or concrete detail | The revised version lets the reader feel or infer the emotion |
| Voice and tone | Rewrite the same idea in two different moods | Word choice matches the intended feeling |
| Character focus | Describe one character through action or choice | The character has 1-2 clear traits, not a list of facts |
| TEEL paragraph | Write one argument paragraph with claim, explanation, example, and link | Each sentence adds a new job and supports the stance |
| Evidence choice | Pick the best example for a claim | The example is specific and directly connected |
| Counter-argument | Write one opposing view and one rebuttal | The rebuttal directly answers the opposing view |
| Discussion balance | Give one fair point for each side | Both sides are represented without accidental persuasion |
| Revision move | Improve one paragraph using one instruction | Draft v2 is visibly clearer, more focused, or more vivid than draft v1 |

Guided Writing should not ask the student to solve every writing problem at once. A session succeeds when the target skill improves, even if the whole piece is still imperfect.

### Exemplar-Led Learning Requirements / 范例带学要求

Each Guided Writing target skill should support exemplar-led learning. The goal is not to make the child copy a model paragraph, but to make one writing move visible, understandable, and repeatable.

Each exemplar-led lesson should include:

1. Good example: a short, high-quality example focused only on the target skill.
2. Why it works: a child-friendly explanation of the writing move.
3. Weak or flat example: a contrast that shows the common problem.
4. Spot the difference: one question that makes the child identify what improved.
5. Try the move: the child writes their own sentence, plan, paragraph, or revision using the same technique.
6. Revise once: the system gives one concrete revision instruction and the child improves the attempt immediately.

Requirements:

- Examples must be short enough that the child studies the technique rather than memorising content.
- Examples should match the current skill, genre, and difficulty band.
- The child should imitate the writing move, not the topic, plot, wording, or full structure.
- The lesson should explicitly name the move being learned, such as "use a sound detail", "make the prompt matter in the ending", or "link the example back to the claim."
- A successful attempt should cite what the child did well in their own writing, not only compare against the model.

Example pattern:

```text
Skill: Show fear without saying "scared"

Good example:
My fingers froze around the doorknob. Behind me, the floorboard groaned again.

Why it works:
It shows fear through body reaction and sound. It does not use the word "scared".

Weak example:
I was very scared because I heard a noise.

Try the move:
Write two sentences showing fear. Do not use scared, afraid, or nervous.
```

### Child-Centered Difficulty Design / 儿童适配难度设计

Guided Writing should sit in the "just-right challenge" zone: not so easy that it feels like copying, and not so hard that the child freezes.

Design requirements:

- One session should usually take 10-15 minutes.
- The task should ask for a small output: one plan, one paragraph, one turning point, one rewrite, or one choice between options.
- The child should see one strong example and one weak or incomplete example before writing when the skill is new.
- The first attempt should be scaffolded with sentence starters, selectable ideas, or visible steps.
- The second attempt should remove one scaffold, not all scaffolds.
- Difficulty should increase by one dimension at a time: less scaffolding, more originality, tighter timing, harder prompt, or longer output.
- The system should avoid asking for a full essay when the target skill is only opening, revision, tone, or evidence.
- The target should be concrete enough that the child knows what "good" means before submitting.

Difficulty bands:

| Band | Student experience | Example |
|---|---|---|
| Supported | Choose, sort, complete, or rewrite with scaffolds | Pick the best of 3 angles and explain why |
| Guided | Produce a short original response with visible steps | Write a 3-part spine plan from a prompt |
| Independent | Produce without sentence starters, but still on one target skill | Write a turning point in 6 minutes |
| Transfer | Use the skill inside a longer guided or full task | Complete a 25-minute task and show prompt threading |

Adaptive rules:

- If the child misses the success condition twice, reduce output size or add a model example.
- If the child succeeds twice in a row, remove one scaffold or increase prompt complexity.
- If the child writes fluently but misses the prompt, shift back to prompt unpacking.
- If the child has strong ideas but weak structure, shift to spine planning.
- If the child has clear structure but flat writing, shift to Show, not Tell or tone.
- If the child improves draft v2 meaningfully, count the session as successful even if draft v1 was weak.

### Achievement And Motivation Requirements / 成就感设计

Guided Writing should create a strong sense of achievement by making improvement visible, not by pretending every draft is excellent.

Requirements:

- Show a before/after comparison when the child revises.
- Celebrate the specific skill gained, not generic praise.
- Use achievement language tied to mastery, such as "Prompt Thread secured" or "Turning Point strengthened."
- Award progress for completing the full loop: attempt -> feedback -> rewrite.
- Let the child see a visible skill badge, streak, or mastery petal when a target skill is met repeatedly.
- Avoid making low first drafts feel like failure; the win condition is meaningful revision.
- When a child reaches the standard, show exactly why: cite the sentence, choice, or change that met the target.

The emotional goal is: "I can see what I improved, and I know how to do it again."

### WR Review Requirements

After writing practice, the student and parent should be able to see:

- Session mode
- Target skill
- Prompt
- Planning notes, if any
- Draft v1
- Revision instruction
- Draft v2
- Feedback summary
- Skill progress update
- One recommended next drill

For full writing tasks, review may additionally show a 1-5 score across:

- Relevance to prompt
- Originality of ideas
- Form / style fit
- Plot / message / argument strength
- Organisation / coherence
- Voice / tone
- Language fluency

Daily micro drills should not show all seven dimensions every time.

### WR Acceptance Criteria

WR requirements are satisfied when:

- A student can complete micro drills, guided writing, and full writing tasks without changing the module framework.
- Writing sessions store both draft and revision, not only final response.
- Feedback is revision-oriented and immediately actionable.
- Prompt relevance is explicitly trained and reviewed.
- Guided Writing sessions expose one target skill, one child-understandable success condition, and one small output.
- Guided Writing target skills can be taught through exemplar-led lessons with good example, weak contrast, explanation, imitation, and revision.
- Guided Writing difficulty can move between supported, guided, independent, and transfer bands based on student performance.
- Full writing tasks can run under a 25-minute ASET-style timer.
- Parent review can distinguish effort, revision, skill progress, and full-task quality.

## 7. Tournament Requirements

Tournament remains the official-style timed challenge layer.

Requirements:

- The user can choose RC, WR, or RC + WR where supported by the existing tournament frame.
- RC tournament uses official-style pacing and withholds feedback until completion.
- WR tournament uses a 25-minute writing window.
- Tournament mode should test transfer of skills, not teach inside the attempt.
- Post-tournament review links back to recommended RC drills or WR coaching sessions.
- Tournament results should not be presented as predicted ASET performance.

## 8. Realistic Learning And Exam Transfer Requirements

The product should reduce the virtual-world feeling across both learning and exam-style practice. If daily learning uses a highly game-like interface, the transfer cost to real ASET conditions may become too high and could hurt performance.

The core RC and WR work surfaces should therefore feel like realistic study and exam preparation environments. Magical framing may remain in navigation, progress, profile, and post-session rewards, but not inside the main reading, writing, timing, or review interaction.

### Mode Separation

The product should clearly separate:

- Realistic learning mode: coaching, hints, examples, revision, and feedback inside a clean study interface.
- Exam simulation mode: timed sections, no hints, no live feedback, review only after completion.

The child should understand: "This is real preparation, with support when I am learning and fewer supports when I am simulating the test."

### Realistic Learning Mode

Learning mode should still be child-friendly, but it should not feel like a separate fantasy activity.

Requirements:

- Use clear reading and writing workspaces rather than heavily themed quest screens.
- Keep passages, prompts, answer options, evidence selection, draft writing, and feedback visually close to real study materials.
- Use calm progress indicators rather than game-like interruptions during the task.
- Keep coaching language practical: "Find the evidence", "Revise this sentence", "Choose the stronger angle."
- Use examples and scaffolds, but make them look like study support rather than magical hints.
- Keep reward animations, story beats, badges, and world progression outside the active work area.
- Avoid decorative UI that competes with text readability or writing focus.
- Avoid fantasy terminology inside the core task if it could confuse the exam skill being practised.

### Narrative And Reward Boundary

The magical world can remain as the motivational wrapper:

- Home map
- Progress history
- Badges or mastery petals
- Session completion screens
- Parent-visible progress summaries
- Optional story rewards after sustained effort

It should not alter:

- How RC questions are displayed
- How answers are selected
- How evidence is reviewed
- How writing prompts are shown
- How drafts are written
- How timers behave
- How feedback explains performance

### RC Exam Realism

RC exam-style sessions should:

- Use a clean test-paper layout rather than a themed quest layout.
- Show question numbers clearly.
- Include answered, unanswered, flagged, and skipped states.
- Preserve a visible countdown timer.
- Avoid animated distractions during the timed section.
- Withhold correctness, explanations, hints, and rewards until the section ends.
- Require the child to practise skip-and-return behavior.
- Include mixed text types in one set, not only one skill at a time.
- Approximate official pacing: 35 questions in 35 minutes for full mode, with shorter practice variants allowed.

### WR Exam Realism

WR exam-style sessions should:

- Use a plain prompt-and-writing-area layout.
- Support image, text, or mixed prompts.
- Provide limited planning space.
- Run a 25-minute timer including planning and review.
- Avoid coaching prompts during the timed attempt.
- Avoid showing live quality scores while writing.
- Allow unfinished work to be submitted when time expires.
- Review only after completion, using the ASET-aligned criteria and one next training recommendation.

### Simulation Boundary

Rewards should appear before or after the attempt, not during it. During active learning and timed sections, the interface should prioritise:

- calm focus
- official-like pacing
- clarity of navigation
- low visual noise
- no story interruptions

The world can frame the session externally, but the inside of the learning or timed attempt should feel like serious preparation, not a game level.

### Realism Acceptance Criteria

Realistic learning and exam transfer requirements are satisfied when:

- A student can complete RC and WR timed sessions with no hints or live feedback.
- Daily RC and WR learning surfaces are visually close to real study or test materials.
- Coaching support is present in learning mode but does not use fantasy mechanics inside the task.
- Timed session interfaces are visually quieter than normal navigation screens.
- The student can practise skipping, flagging, returning, and submitting.
- Rewards and story feedback occur only after completion.
- Parent review can distinguish training performance from exam-style performance.

## 9. Parent Dashboard Requirements

Parent needs should be served through plain-language diagnostic summaries.

For RC, parent view should answer:

- Which text types are strongest and weakest?
- Which comprehension skills are weakest?
- Is timing improving?
- Is the student choosing unsupported inferences?
- Is visual literacy being neglected?
- What should be practised next?

For WR, parent view should answer:

- Is the writing prompt-centered?
- Are ideas becoming more original?
- Is structure improving?
- Is the student revising meaningfully?
- Which writing skill needs the next drill?
- Are full timed tasks improving without overusing memorized structures?

## 10. Out Of Scope

The following are not part of this requirements redesign:

- Reopening QR or AR.
- Replacing the magical world framework.
- Building a new top-level module structure.
- Claiming official ASET score prediction.
- Treating AI writing feedback as equivalent to official human marking.
- Requiring image generation for every writing session.
- Turning every WR session into a full essay.
- Turning every RC session into a full exam.

## 11. Open Questions

These decisions should be confirmed before implementation planning:

1. Should Guided Reading remain paused, or should it become the main RC remedial path for weaker readers?
2. Should RC skill taxonomy expand from the current 6 codes to the fuller ASET-informed set, or should the new subskills live as secondary tags under the existing 6 codes?
3. Should WR modes explicitly separate Narrative, Persuasive, and Discussion in the UI, or should genre be selected inside each mode?
4. Should full writing task scoring show a numeric 35-point home rubric to students, or only to parents?
5. Should timed WR tasks enforce 25 minutes strictly, or allow practice variants such as 12-minute microdrafts and untimed revision?
6. How much Chinese support should be visible in the child-facing experience versus parent/reference documentation?
7. Should parent dashboard recommendations be generated by deterministic rules, AI summaries, or a hybrid?
8. What is the first release priority: RC diagnostic depth, WR coaching flow, or tournament alignment?
9. What source policy should RC use for real-world articles: public-domain only, licensed content, manually curated links, or AI-adapted summaries from source metadata?
10. Should RC self-verification be mandatory for all generated questions before persistence, or initially required only for tournament-grade questions?
11. How much of the magical world should remain visible during active RC/WR work: none, minimal header only, or only before/after sessions?

## 12. Recommended First Product Slice

The smallest coherent next slice is:

1. RC: add richer text-type and skill tagging, real-world-source adaptation guidance, verified answer explanations, evidence-aware review, and a simple missed-question error log.
2. WR: ensure the three-mode coaching flow supports prompt unpacking, draft v1, revision instruction, draft v2, and skill progress.
3. Parent view: show one next recommended drill for RC and one for WR.
4. Tournament: keep existing timed structure, but align post-review links to the new RC/WR skill tags.

This preserves the current module framework while making the user needs much sharper.
