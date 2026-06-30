# Thinkering Quill — Product Requirements Document
**Version 2.0** | Merged & Updated

---

## 1. Product Overview

**Product Name:** Thinkering Quill
**Category:** Story-driven adaptive learning platform for children
**Primary Platform:** Local web app (browser-based, runs on home computer)
**MVP Target:** Year 5 children (age 10–11) preparing for WA GATE selective entry exams

**Core Fantasy Theme:**
A magical academy where children grow from **Novice Scribe** to **Master of the Quill** by using real thinking, logic, and problem-solving. Every skill learned in the Archive Hall is the same magic that powers the real world.

**Positioning Statement:**
Thinkering Quill is a story-driven learning adventure that turns reasoning, persistence, and curiosity into magical growth. Children solve meaningful challenges, earn magical artifacts, discover how their skills live in the real world, and shape their identity as a wise mage — while a gentle integrity system reflects the difference between earned knowledge and empty shortcuts.

**Current Product Focus Clarification:**
Thinkering Quill is currently a **highly targeted WA GATE / ASET preparation app** focused on two active areas: **Reading Comprehension** and **Writing**. Reading Comprehension remains an exam-focused training loop built around repetition, strengthening, progression, and feedback. The **Writing** module is intentionally different: it is being redesigned as a **writing coaching system**, not a one-shot "write a full piece and let AI score it" experience. Its purpose is to build real writing ability through skill drills, scaffolds, revision, and staged composition practice.

Quantitative Reasoning and Abstract Reasoning are closed in the current product surface. Their generators, renderers, taxonomy, and historical records remain in the codebase for compatibility and possible future reactivation, but new QR/AR practice is not part of the active design.

**Core Philosophy (产品灵魂):**
> 考试是为了学习知识，知识是为了解决实际问题。把现实活成游戏。
> 熟悉 + 惊喜 = 幽默。兴趣是最好的老师。

Tests exist to build knowledge. Knowledge exists to solve real problems.
The magic of the Archive Hall is the same magic that runs the real world.
Familiar thinking + an unexpected scenario = delight. Interest is the best teacher.

---

## 2. Product Vision

The app must make children feel:

1. **Thinking is magical** — not homework with decorations
2. **Effort changes the world** — every quest visibly advances the story
3. **Honest learning is more powerful than shortcuts** — the Shadow Drift system mirrors this
4. **Mistakes are part of mastery** — failure is a learning event, never a punishment
5. **Knowledge lives in the real world** — every skill practised in the Archive Hall is already alive outside it

The app should not feel like homework. It should feel like a living magical world powered by curiosity, reasoning, and integrity — where the greatest discovery is that real life runs on the same spells.

---

## 3. Target Users

### Primary Users
- Children aged **7–12** (MVP focus: Year 5, age 10–11, WA GATE preparation)
- Children who respond to storytelling, collection systems, and visible progression

### Secondary Users
- Parents who want meaningful, trackable screen time
- Teachers/tutors who want structured reasoning practice

### User Segments
1. **Curious Explorer** — enjoys fantasy, discovery, and collecting
2. **Puzzle Solver** — likes logic, patterns, strategy, challenge
3. **Reluctant Learner** — motivated by story, rewards, and visual progress
4. **Achievement Hunter** — motivated by ranks, unlocks, and mastery

---

## 4. Core Product Pillars

### 4.1 Thinking First
Every progression mechanic must be tied to actual reasoning. Passive tapping earns nothing.

### 4.2 Story-Driven Learning
Challenges are embedded in a magical journey. The curriculum is invisible; the adventure is real.

### 4.3 Knowledge Connects to Life
After every session, the child discovers how the skills they just used are alive in the real world. This is not an add-on — it is the soul of the product.

### 4.4 Integrity Matters
The product rewards authentic learning and reflects shortcut behaviour through narrative — never shame.

### 4.5 Emotional Safety
The Shadow Drift path is symbolic and always reversible. The child is never labelled, blocked, or humiliated.

### 4.6 Adaptive Confidence
80% of challenges come from known territory (familiar → confidence). 20% push into new ground (challenge → growth). Yesterday's 20% becomes tomorrow's 80%.

---

## 5. Core Narrative

In the world of **Thinkering Quill**, every child receives a mysterious feather quill from the Great Archive of Magic. This quill responds not to power, but to **thought**.

The world is powered by five ancient schools of magic:

| School | Domain | Player Attribute |
|---|---|---|
| **Logic** | Order, deduction, sequences, proof | Logic |
| **Insight** | Pattern recognition, abstraction, analogies | Insight |
| **Craft** | Step-by-step construction, creative expression | Craft |
| **Focus** | Memory, attention, persistence, comprehension | Focus |
| **Wisdom** | Reflection, ethics, choosing the right path | Wisdom |

The child begins as a **Novice Scribe** in a magical academy. To grow, they must restore forgotten realms, solve rune puzzles, unlock ancient tools, and help magical creatures and kingdoms — using the same thinking that doctors, chefs, athletes, and architects use every day.

The Quill can sense whether knowledge is truly earned. Rapid guessing, hint abuse, and shortcuts corrupt the Quill's light. The child's aura darkens — not as punishment, but as a narrative mirror: *power taken without understanding casts only shadows*.

Recovery is always possible through honest effort and reflection.

---

## 6. The Seven Magical Regions (MVP World Map)

| Region | Learning Zone | WA GATE Subject |
|---|---|---|
| 🏛️ **The Archive Hall** | Home / hub | Daily quest, rank, profile |
| 🌲 **Forest of Patterns** | Abstract Reasoning | Paused / retained for compatibility |
| 🕰️ **Clocktower of Logic** | Quantitative Reasoning | Paused / retained for compatibility |
| 🏔️ **Lake of Reflection** | Reading Comprehension | Passages, inference, vocabulary |
| 🔮 **Workshop of Runes** | Creative Writing (CIIW) | Writing coach: skill drills, guided writing, staged full tasks |
| 🌑 **Shadow Vault** | Integrity Recovery | Restoration quests |
| 🗼 **Tower of Ascension** | Focused Tournament | Timed RC + Writing challenge |

The current app unlocks the Archive, Lake, Workshop, and focused Tower. The Shadow Vault appears only when Shadow Drift score exceeds threshold.

---

## 7. Official ASET Exam Structure

> Source: ASET Handbook 2026 — Department of Education, Western Australia

| Test | Questions | Time | Pace | App Difficulty |
|---|---|---|---|---|
| Reading Comprehension | 35 MCQ | 35 min | ~60 sec/q | ⭐⭐⭐ 3 |
| Communicating Ideas in Writing | 1 written task | 25 min | open | ⭐⭐⭐⭐⭐⭐⭐⭐ 8 |
| Quantitative Reasoning | 35 MCQ | 35 min | ~60 sec/q | ⭐⭐⭐ 3 |
| Abstract Reasoning | 35 MCQ | 20 min | **~34 sec/q** | ⭐⭐⭐⭐⭐ 5 |

**Exam day order:** RC → CIIW → ☕ 10 min break → QR → AR
**Scoring:** 1 point per correct MCQ. No penalty for wrong answers. CIIW marked by 2+ independent markers.
**Key ASET philosophy:** Tests measure natural potential and reasoning aptitude — not curriculum knowledge.

---

## 8. Knowledge Point Taxonomy

### Quantitative Reasoning (16 topics)

**Current status:** paused in the active product surface. Retained for historical records, review compatibility, and possible future reactivation.

| Code | Topic | Example |
|---|---|---|
| QR-01 | Number patterns & sequences | 2, 5, 10, 17, _? |
| QR-02 | Probability & chance | Jar of marbles — chance of picking red |
| QR-03 | Combinatorics & counting | How many outfit combinations? |
| QR-04 | Ratio & proportion | Recipe scaling, map distances |
| QR-05 | Fractions & percentages | What fraction is shaded? |
| QR-06 | Time & rate | Train speeds, work completion |
| QR-07 | Logical deduction with numbers | If A > B and B > C, then… |
| QR-08 | Data interpretation — tables | Read and compare table data |
| QR-09 | Data interpretation — charts | Bar/line/pie chart reading |
| QR-10 | Measurement & spatial reasoning | Area, perimeter, volume (no formula recall) |
| QR-11 | Money & economic reasoning | Best value, change, profit/loss |
| QR-12 | Set theory & Venn diagrams | How many in both groups? |
| QR-13 | Logical puzzles | Truth/lie deductions, knights & knaves |
| QR-14 | Symmetry & transformation | Reflect/rotate a number grid |
| QR-15 | Multi-step word problems | Combine 2–3 topics in one scenario |
| QR-16 | Science reasoning | Mass, forces, circuits — no curriculum needed |

### Abstract Reasoning (10 topics)

**Current status:** paused in the active product surface. Retained for historical records, review compatibility, and possible future reactivation.

| Code | Topic | Question Type |
|---|---|---|
| AR-01 | Shape rotation (clockwise/anticlockwise) | Sequence / Pattern |
| AR-02 | Shape reflection (mirror) | Sequence / Pattern |
| AR-03 | Fill attribute changes (solid→outline→striped) | Sequence / Pattern |
| AR-04 | Size attribute changes (big→small) | Sequence / Pattern |
| AR-05 | Element count changes (1→2→3 per cell) | Sequence |
| AR-06 | Position changes (shape moves within cell) | Sequence / Pattern |
| AR-07 | Combination rules (cell = sum of previous) | Pattern |
| AR-08 | Odd-one-out (3 share a rule, 1 doesn't) | Standalone |
| AR-09 | Multi-attribute simultaneous change | Sequence / Pattern |
| AR-10 | Analogy (A:B as C:?) | Pattern |

**Rendering:** Abstract Reasoning questions use SVG grids rendered by React from structured JSON data. No image generation needed. Shapes: triangle, circle, square, pentagon, star, arrow, cross — each with rotation (0/90/180/270°), fill (solid/outline/striped), size (small/large).

### Reading Comprehension (6 topics)

| Code | Topic |
|---|---|
| RC-01 | Main idea / author's purpose |
| RC-02 | Explicit information retrieval |
| RC-03 | Inference & implied meaning |
| RC-04 | Vocabulary in context |
| RC-05 | Text structure & organisation |
| RC-06 | Table / diagram / chart comprehension |

### Guided Reading Training Mode

**Current status:** paused. The active Reading Comprehension flow is the standard passage-based quest loop.

Reading Comprehension should support a training mode for children who find normal timed reading too difficult. This mode teaches the process before expecting speed:

1. **Read the questions first** — understand what information is being hunted.
2. **Mark related information in the passage** — select the sentence, phrase, row, or clue that supports the answer.
3. **Answer using the marked information** — choose the MCQ answer only after evidence is selected.

In Guided Reading, finding the relevant information is more important than the final answer. Rewards and feedback should therefore weight evidence selection more heavily than answer correctness. The goal is to train active reading: children learn to connect each answer to text evidence instead of guessing from memory or general impression.

---

## 8a. ExamSuccess Subject Pedagogy

> Source: ExamSuccess.com.au — 6 preparation courses reviewed and synthesised.
> These findings inform question generation prompts, hint scaffolds, and writing coaching content.

---

### 8a.1 Quantitative Reasoning — Key Strategies

**Number Series: 6 Subtypes**

All sequence questions belong to one of these six categories. The AI question generator and hint system use this taxonomy:

| Subtype | Description | Example |
|---|---|---|
| **Ascending** | Each term higher than the last | `2, 5, 9, 14, _` (gaps +3, +4, +5…) |
| **Descending** | Each term lower than the last | `100, 91, 83, 76, _` |
| **Combination** | Alternating add/multiply or mixed operations | `3, 6, 5, 10, 9, 18, _` |
| **Gaps** | The *differences* between terms form their own pattern | `1, 2, 4, 7, 11, _` (gaps: 1,2,3,4…) |
| **Stand-in** | One number acts as a placeholder or is excluded from the pattern | `4, 9, 0, 16, 25, 0, _` |
| **Dual-track (Jumps)** | Two interleaved sequences — odd-position and even-position terms follow separate rules | `5, 0, 7, -1, 9, -2, _` |

**Grouped Images & Matrices**
- Numbers embedded in shapes or grids — check horizontal, vertical, and diagonal relationships
- Verify any rule against multiple rows/columns before committing

**Worded Problems: The 5-Step Coding Method**

> "Code" the problem first — convert English into maths, then calculate.

1. **Requirement** — what exactly is the question asking for?
2. **Notate** — write shorthand for every piece of data; discard irrelevant words
3. **Calculate** — connect symbols to the question
4. **Solve** — produce the answer
5. **Check** — does the answer make sense in context?

**Rates: The Rate-of-1 Principle**

> Always reduce to "per 1 unit" before scaling.
> _"Rose writes 3 pages in 12 min → ¼ page/min. Eric writes 12 pages in 30 min → 2/5 page/min."_

**3-Step General Test Strategy**
1. Identify the question type
2. If solvable quickly — solve it
3. If not — skip and guess at the end (B or C are statistically slightly higher)

---

### 8a.2 Abstract Reasoning — Key Strategies

**Core Principle: Every pattern is already there — your job is to find it.**

**Strategy 1 — Made Up of Parts**
Decompose each image into its individual components before looking for a rule. Never analyse the whole image as one unit.

**Strategy 2 — Patterns Within Image vs Across Sequence**
Check for rules inside a single image *and* rules that change across the sequence.

**Strategy 3 — Commonality + Isolation**
- **Commonality**: Which attribute is present in every image? → That is the sequence rule.
- **Isolation**: Which attribute appears in only one image? → That image may be the odd-one-out, or that attribute is the key differentiator.

**The 14 Attribute Types (Pattern Vocabulary)**

| Category | Attributes |
|---|---|
| Spatial | Direction (compass: N/S/E/W/NE/SE/SW/NW), Position (map-coordinate), Stacks, Ordering |
| Transformations | Rotation (clockwise/anticlockwise, 45°/90°/180°), Flips, Inverse, Combined transformation |
| Visual | Size (big→small), Fill/Colour (solid→outline→striped), Angle |
| Compound | Superimposition (two shapes overlaid — predict combined result), Odd-one-out |
| Symbol-embedded | Letters in patterns, Numbers in patterns |

**Odd-One-Out questions**: Apply commonality first to find what 3 images share, then isolation identifies the outlier. Do not try to find what is unique about each image individually.

**Time Strategy**: ~34 seconds per AR question in the real ASET. If a pattern is not found within budget — skip and guess (B or C).

---

### 8a.3 Reading Comprehension — Key Strategies

**Read questions first, then the passage.** Reading the passage first causes double-reading and wastes time.

**4-Step Approach per Question**
1. Find and read the question
2. Know what you are looking for in the text
3. Eliminate options that contradict the text
4. Use keyword weighting and option differentiation to select

**Text Types Covered in ASET/GATE**

| Type | Sub-skill |
|---|---|
| Narrative (fiction) | Literal, figurative, implied meaning |
| Non-fiction | Provided information, implied inference |
| Interview | Distinguishing voice, stance, implied attitude |
| Historical text | Context inference, archaic vocabulary |
| Autobiographical | Personal voice, perspective, reliability |
| Poetry | Structure analysis, meaning/metaphor |
| Cartoons | Image inference, language-image interaction |
| Proverbs / idioms | Figurative meaning, application |

**Comprehension Levels**
- **Literal**: directly stated in the text
- **Figurative**: stated through imagery, metaphor, or tone
- **Implied**: not stated — must be inferred from context clues

**Time safeguard**: If the last 30 seconds remain with unanswered questions — guess B or C. Never leave blanks.

---

### 8a.4 Narrative Writing — Key Strategies (CIIW)

**Time Allocation: 10 / 75 / 15**

| Phase | Share | 20-min exam | 25-min ASET |
|---|---|---|---|
| Plan | 10% | 2 min | 2.5 min |
| Write | 75% | 15 min | ~19 min |
| Review | 15% | 3 min | ~4 min |

**Word Count Targets**

| Time | Paragraphs | Target words |
|---|---|---|
| 20 min | 4 | 250–300 |
| 25 min | 4–5 | 300–400 |
| 30 min | 5 | 350–400 |

**The Planning Rule**
> Write one sentence per paragraph — nothing more. If "this story is about…" cannot be completed in one sentence, the idea is not focused enough yet.

**Prompt Anchoring (non-negotiable)**
The prompt must be the *core* of the story — not tacked on. Three integration methods:
- Image prompt → the main action depicted becomes the main event
- Word prompt → the word appears in the central paragraph(s)
- Sentence prompt → can open or close the story

If a marker cannot immediately see how the story connects to the prompt — marks are lost regardless of writing quality.

**Characters**: 1–2 characters maximum in a timed piece. More adds complexity without reward.

**Structures to avoid in exam conditions**: poetry, exposition, persuasive writing, non-standard formats, excessive dialogue.

**Show, Not Tell — 4-Step Process**
1. Identify the emotion/state to convey
2. Find the physical sensation or action that *produces* that emotion in the reader
3. Write the scene using only observable detail
4. Read back: if you used the emotion word itself — replace it

**Stand-Out Techniques** (after core skills are solid)
- Unexpected angle on a familiar prompt
- Sensory opening that drops the reader into a scene
- Circular structure (ending echoes the opening)
- A specific, concrete detail that makes the world feel real

---

### 8a.5 Persuasive & Discussion Writing — Key Strategies (CIIW)

**Time Allocation: 25 / 60 / 15**

| Phase | Share | 20-min exam | 30-min exam |
|---|---|---|---|
| Plan | 25% | 5 min | 7.5 min |
| Write | 60% | 12 min | 18 min |
| Review | 15% | 3 min | 4.5 min |

*(Planning takes longer than narrative because argument selection is the highest-leverage decision.)*

**Genre Distinction**

| | Persuasive | Discussion |
|---|---|---|
| Goal | Convince the reader | Present both sides fairly |
| Stance | Clear single position | Balanced, may conclude with view |
| Counter-argument | Required | Not required |
| Use of "I" | Acceptable | Minimal |

**Persuasive Structure: TEEL × 3**

```
Introduction: topic sentence → stated position → preview two arguments
Body P1:  Topic → Explanation → Example/Evidence → Link back
Body P2:  Topic → Explanation → Example/Evidence → Link back
Counter-argument: acknowledge opposing view → rebut with evidence
Conclusion: restate position → call to action or closing thought
```

**Discussion Structure**

```
Introduction: topic sentence → preview both sides
Body P1: Argument for (TEEL)
Body P2: Argument against (TEEL)
Body P3: (optional) Second argument for
Conclusion: balanced summary → your view (optional)
```

**Language and Tone Rules**
- Build authority through logic, not emotion
- Avoid: all-caps, excessive punctuation, exaggerated claims, stacked rhetorical questions
- Each sentence carries one clear idea — no nested clauses
- Persuasive uses "I believe…"; Discussion stays objective

**Argument Selection** is the highest-leverage skill. A well-chosen, original argument earns more than a common one well-executed. Pre-prepare 3–5 flexible arguments before exam day.

---

## 9. 80/20 Adaptive Session Composition

### The Principle
> 熟悉建立自信，惊喜推动成长。

Every practice session is composed of:
- **80% familiar** — topics where mastery level ≥ 3 (confident territory)
- **20% challenge** — topics where mastery ≤ 2, or topics never attempted

The "familiar" questions are not boring repeats — generators and AI prompts must wrap familiar reasoning in **fresh, surprising, or humorous scenarios**. Same spell, new costume.

### Mastery Scoring (per knowledge point)

Tracked in `KnowledgeMastery` table after every session:

```
masteryScore = (
  firstChoiceAccuracy × 0.50 +   ← most honest signal of true understanding
  finalAccuracy       × 0.25 +   ← adjusted for hint use
  speedScore          × 0.25     ← time vs. expected pace
) × hintPenaltyFactor

hintPenaltyFactor = 1.0 - (avgHintsUsed × 0.15)
speedScore = clamp(expectedTimeMs / actualTimeMs, 0.0, 1.0)
```

| Score | Level | Label |
|---|---|---|
| 0.0 – 0.3 | 1 | 🌱 Seedling |
| 0.3 – 0.55 | 2 | 🌿 Growing |
| 0.55 – 0.75 | 3 | 🌳 Developing |
| 0.75 – 0.9 | 4 | ⭐ Strong |
| 0.9 – 1.0 | 5 | 💎 Mastered |

### Per-Question Analytics

Every MCQ attempt records:

| Field | Meaning |
|---|---|
| `firstChoiceCorrect` | Was the first selection correct? (before any change) — truest mastery signal |
| `finalAnswerCorrect` | Was the submitted answer correct? |
| `timeSpentMs` | Total time from display to submit |
| `minimumReadTimeMs` | Enforced minimum read time (prevents rapid tapping) |
| `hintsUsed` | Number of hint scrolls consulted |
| `changedAnswer` | Did the student change their first selection? |
| `knowledgePointCode` | Which topic this question tests |

---

## 10. The 熟悉 + 惊喜 = 幽默 Principle in Question Generation

When the app generates a batch of questions, familiar skills should still appear in fresh, surprising, or playful scenarios. This applies whether the content is produced by a local deterministic generator or by an AI provider.

For AI-generated content, the prompt explicitly instructs:

> "For 1-2 of the familiar-topic questions, wrap the same reasoning in an unexpected, funny, or magical scenario. A probability question about dragons stealing gems from a wizard's vault tests the same skill as marbles in a jar — but surprises and delights instead of boring. Keep the reasoning identical; change the costume entirely."

For locally generated QR/AR content retained in the codebase, the generator should preserve solver-backed correctness while varying the scenario, stimulus, labels, and narrative surface.

This creates the moment children love: *I already know how to do this — but wait, this is hilarious.* That moment of recognition and delight is the engine of intrinsic motivation.

---

## 11. "Spells in the Wild" — Real World Connection

### The Core Idea
> 考试是为了学习知识，知识是为了解决实际问题。

After every practice session or tournament, before the reward screen:

> *"Your quill glows. It has sensed this magic in the world beyond the Archive…"*

The app shows **1–2 short stories** (150–200 words each) connecting the knowledge points just practised to a vivid, real-life scenario. The child discovers that the exact thinking they used in the wizard challenge is alive in the real world right now.

### Story Rules
1. **Real protagonist** — a specific person with a specific job
2. **Concrete numbers** — the story actually performs the reasoning with real quantities
3. **"Spot the spell"** — ends with: *"Can you see where [spell name] appeared?"*
4. **60–90 seconds to read** — short, specific, punchy
5. **Any tone** — funny, dramatic, mysterious, surprising
6. **Age-appropriate** — food, sport, nature, animals, technology, adventure

### Real World Story Examples

| Knowledge Point | Story Seed |
|---|---|
| QR-02 Probability | A weather forecaster tells a farmer: "3 in 5 chance of rain tomorrow — save the watering?" |
| QR-03 Combinatorics | A chef designing a set menu calculates how many 3-course combinations are possible |
| QR-06 Time & Rate | A paramedic calculates how long a 500ml IV bag will last at 120ml/hour |
| QR-13 Logic puzzles | A detective with three suspects and three contradicting stories — only one can be true |
| AR-01 Rotation | An architect rotating a floor plan to check how afternoon sunlight enters each room |
| AR-07 Combination rules | A game programmer: "When two power-ups overlap, the player gets both effects combined" |
| RC-03 Inference | A doctor reading between the lines of a patient's vague symptoms to reach a diagnosis |
| RC-06 Charts | A nurse spotting an unusual trend in a vital signs chart before symptoms appear |

### The Field Journal (野外日志)

Every "Spells in the Wild" story is saved to the student's personal **Field Journal** — a parchment-style notebook accessible from the nav bar.

- Organised by knowledge point code
- Each entry: story + "spot the spell" question + the student's own answer (optional, earns +5✦)
- Collecting all stories for one knowledge point unlocks a **"Living Spell"** badge
- Parents can read the journal — it is the most meaningful artefact of learning in the app
- Over time, the journal becomes a living map of how the child connects thinking to life

### Session Flow with "Spells in the Wild"

```
Complete session
      ↓
"Spells in the Wild" screen
  (AI generates 1-2 stories based on top knowledge points from session)
      ↓
Reflection prompt  ("How did you figure out the trickiest question?")
      ↓
Reward screen  (Sparks ✦ + artifact + badge check)
      ↓
Back to Archive Hall
```

---

## 12. Progression System

### Ranks
`Novice Scribe` → `Rune Apprentice` → `Arcane Solver` → `Puzzle Adept` → `Spell Scholar` → `Logic Mage` → `Master of the Quill`

Each rank requires: Knowledge Sparks threshold + minimum accuracy across subjects.

### Player Attributes (5 stats)

| Attribute | Raised by |
|---|---|
| **Logic** | QR correct answers |
| **Insight** | AR correct answers |
| **Focus** | RC correct answers |
| **Craft** | CIIW writing sessions |
| **Wisdom** | Reflection prompts answered + integrity maintained |

### Resources

| Resource | Symbol | Source |
|---|---|---|
| Knowledge Sparks | ✦ | Correct answers, writing, Oracle, reflection |
| Quill Energy | 🪶 | Restored daily (10/day); spent on hints |
| Artifact Shards | 🔷 | Perfect scores, streak milestones |
| Light Essence | 🌟 | Honest play, recovery quests |
| Shadow Residue | 🌑 | Accumulates from suspicious patterns; decays over time |

### XP Economy

| Action | Sparks ✦ |
|---|---|
| MCQ correct, no hint | +10 |
| MCQ correct, with hint | +7 |
| MCQ correct after first-choice wrong | +5 |
| Speed bonus (answered in < 45s) | +2 |
| Writing session (avg score × 10) | up to +50 |
| Field Journal "Spot the spell" answered | +5 |
| Reflection prompt answered | +8 |
| Oracle question asked | +5 |
| Recovery quest completed | +15 |
| Focused Tournament completed | score-proportional |

### Progression Implementation Requirements

- Quest attempts immediately update XP, rank, subject stats, attributes, and `KnowledgeMastery`.
- Writing sessions update XP, Craft, optional Wisdom, and `WritingSkillProgress`.
- Focused Tournament completion must also update profile XP/rank and subject-level learning history. This is required for tournament results to affect parent reports and future weak-topic recommendations, not just the tournament score screen.
- Score-affecting updates must be computed from server-persisted question records, never from client-submitted correctness.

---

## 13. Pre-Generation + Navigation Model

All practice sessions pre-generate every question before the student begins. No waiting mid-session.

### Session Start
1. Student selects: **Zone** + **Question count** (5 / 10 / 15 / 35) + **Difficulty** (Apprentice / Journeyman / Archmage)
2. Loading screen: *"Preparing your challenges…"* — the app pre-generates all questions using the 80/20 topic mix before the session begins
3. First question displayed immediately

### ASET Stimulus-Style Generation
Quest and Tower questions for enabled objective subjects are generated from **stimulus material**, not standalone school-style drills.

- **QR** is currently paused, but the retained deterministic local rule engine uses solver-backed answers. It should use unfamiliar rule systems, data displays, maps, grids, instruments, proportional diagrams, and constraint models. One stimulus may support 2-4 related questions.
- **AR** is currently paused, but the retained deterministic local visual templates and React-rendered structured SVG/cell data should primarily use ASET-style next-in-sequence and complete-the-pattern visual stimuli, including compound cells with multiple shapes, marks, shading, movement, and overlays.
- **RC** uses AI-generated stimulus sets such as novel extracts, informational articles, response lists, charts, timelines, maps, quotations, and visual-literacy materials, validated before persistence.
- Difficulty labels control stimulus complexity only: Apprentice is shorter/directer, Journeyman adds cross-checking, and Archmage uses denser multi-step stimulus material.
- Challenge or weak-topic focus must not create ordinary warmup questions; every question must require reading or modelling the stimulus.
- Malformed or incomplete generated content must be rejected or regenerated before it enters the learning record.

### In-Session Navigation
```
[← Previous]   Question 3 of 10   [Skip ⚑]   [Next →]

 ✦ ✦ ● ○ ⚑ ○ ○ ○ ○ ○    ← crystal navigator
   answered  current  skipped  unanswered
```

- **Previous / Next**: freely move between questions
- **Skip**: flags with ⚑, moves to next — can return any time
- **Jump**: tap any crystal in the navigator
- **Submit**: available after all questions viewed; confirms unanswered count

### Hint System — Ancient Scroll (costs 🪶 Quill Energy)

| Scroll | Energy Cost | Content |
|---|---|---|
| Scroll 1 | −2 🪶 | Socratic guiding question — nudges without giving away the answer |
| Scroll 2 | −3 🪶 | Eliminates one wrong option + names the reasoning strategy |

- Hints cached client-side by `questionHash` — same question never re-costs
- Practice mode: energy cost only. Focused Tournament: energy + −3✦ Sparks per scroll
- **AR hints**: include a visual annotation overlay highlighting relevant SVG grid cells
- **CIIW**: no hints (matches real ASET); "Inspiration Nudge" (−1🪶) offers one spark of direction without giving content

---

## 14. Subject Detail: Communicating Ideas in Writing (CIIW)

### Official ASET Format
- 25 minutes, one written response
- Prompt: image, text, or both
- No genre/style restriction
- Marked by minimum 2 independent markers

### Official Marking Criteria (7 dimensions)
1. Relevance to the prompt *(must be central — not superficial)*
2. Complexity, freshness, and interest of ideas
3. Style and form, and how they enhance ideas
4. Strength of plot / message / issue / information
5. Organisation and coherence
6. Distinctiveness of voice and tone
7. Appropriateness, expressiveness, and fluency of language

### Writing Module Redesign Principles
Writing in Thinkering Quill is **not** primarily a simulation of an automatic scoring teacher. It is a **coaching system** designed to improve real writing ability.

Core principles:
- Writing training prioritises:
  - topic selection
  - idea generation and clarity of intent
  - structure and organisation
  - detail expansion
  - `show, not tell`
  - revision and improvement
- AI is used mainly to:
  - generate scaffolds
  - provide examples and contrasts
  - give specific revision prompts
  - coach the student through rewriting
- AI is **not** the long-term primary judge of writing quality, and should not be treated as equivalent to official human marking
- Full ASET-style writing tasks remain important, but they are **stage checks**, not the default daily training unit

### Writing Skill Areas
The Writing module is organised around trainable sub-skills rather than only full-piece submission.

- **Idea generation** — choosing a workable angle and central idea
- **Prompt interpretation** — understanding what the prompt invites without writing off-topic
- **Structure and organisation** — openings, paragraphing, progression, endings
- **Expression and style** — vivid phrasing, sentence variation, tone
- **Show, not tell** — using actions, sensory detail, and scene evidence instead of flat explanation
- **Revision and improvement** — identifying weaknesses and rewriting with purpose
- **Language control** — fluency, precision, grammar, and sentence clarity

Each skill area can be:
- trained independently
- given targeted feedback
- tracked as gradual progress over time

### Training Model — Writing as Coaching, Not Just Scoring
The default writing experience is redesigned into three layers:

#### `micro skill drill`
- 5–8 minutes
- trains one writing skill at a time
- examples:
  - convert `tell` into `show`
  - improve an opening hook
  - rewrite a flat sentence with sensory detail
  - expand a paragraph with stronger evidence or imagery
  - choose the strongest central idea from several options

#### `guided writing`
- 10–15 minutes
- semi-structured writing focused on one part of a full piece
- examples:
  - write only the opening
  - write only the middle conflict / turning point
  - create a quick outline
  - improve a weak ending
  - reorganise a paragraph sequence for clarity

#### `full writing task`
- used periodically
- preserves the ASET-style experience
- can still use image, text, or mixed prompts
- used to check whether the student can transfer trained skills into a full response
- not used as the default everyday training format

### New Writing Feedback Contract
Default feedback should be short, specific, and revision-oriented.

Each writing interaction should aim to produce:
- `one strength`
- `one priority issue`
- `one revision instruction`
- `optional model example`
- `optional retry / rewrite step`

Feedback principles:
- prioritise "what to improve next" over broad summary judgment
- do not default to showing all 7 ASET scoring dimensions after every task
- do not let praise become generic or empty
- keep revision tasks small enough that the student can immediately act on them

### Writing Training Loop
The core loop for daily writing practice is:

1. Choose a writing skill
2. View one strong and one weak example
3. Complete a short writing task
4. Receive one specific revision prompt
5. Rewrite immediately
6. Compare before and after
7. Update skill progress
8. Return to a full writing task only after repeated skill practice

This replaces the weaker loop of:

`write once -> receive a score -> stop`

### Image Prompt Role (Retained but Reduced)
Image prompts remain part of the product because they match ASET-style stimulus variety, but their role is reduced.

- image prompts are primarily used in `full writing task`
- `micro skill drill` and `guided writing` do **not** require image generation by default
- the Writing module should not depend on image generation to begin training
- image + text prompts remain useful for staged assessment, not for every daily lesson

### Data and Tracking Requirements
Writing data must support progress over drafts and revisions, not just store a single final response.

Minimum data to track:
- session type
- target skill
- prompt
- outline or planning notes
- draft v1
- revision instruction
- draft v2
- feedback summary
- skill progress update

The system should avoid reducing writing history to only:
- one final composition
- one feedback JSON blob

### ASET Alignment
The official 7 ASET dimensions still matter, but they are used differently:
- they inform the long-term design of skill areas
- they guide full-task review and checkpoint tasks
- they do **not** dominate every daily interaction

This keeps the module aligned with the real exam while avoiding the low-yield pattern of "full essay every time, then AI score."

### CIIW Reward Direction
Writing rewards should celebrate effort, revision, and completion of meaningful training loops — not only final polished output.

This means rewards should be available for:
- completing a skill drill
- performing a revision step
- finishing a guided writing session
- completing a full task

Full-task writing can still receive larger celebration moments, but daily writing growth should come from coached improvement, not surprise-box scoring alone.

---

## 15. Shadow Drift System (Integrity Mechanic)

### Design Principle
This is **narrative consequence**, not moral judgment. The system never says "you cheated." It says: *"The Quill senses unstable magic."*

### Behaviour Signals Tracked

| Signal | Severity Weight |
|---|---|
| Answer time < minimum read time for question length | +15 |
| 3+ rapid retries on same question (< 5s each) | +20 |
| Hint used, then same wrong answer repeated | +10 |
| 2+ hints on 3+ consecutive questions | +12 |
| Sudden perfect score after persistent low accuracy | +8 |
| Reflection prompt skipped 3+ times in a row | +5 |

### Shadow Score → Aura States

| Score | Aura | Child Sees |
|---|---|---|
| 0–29 | ✨ Bright | Nothing — normal experience |
| 30–59 | ⚡ Unstable | After session: *"The Quill senses some instability…"* |
| 60–79 | 🌑 Shadow Creeping | Aura darkens; Shadow Vault region unlocks |
| 80+ | 🌑 Shadow Drift | XP halved until recovery quest completed |

### Recovery
- Complete a Restoration Quest in the Shadow Vault
- Consistent honest play for 3 sessions reduces score by 20/session
- Recovery earns Light Essence 🌟 and restores aura
- All learning content always accessible, regardless of aura state

### Safeguards (non-negotiable)
- Never act on a single signal — patterns only, with thresholds
- Single-question signals may be logged as raw evidence, but aura changes, XP halving, or recovery prompts require aggregated patterns across attempts or sessions
- Never block content access
- Never use frightening imagery
- Child never sees a raw score — only aura symbol + narrative copy
- Parent dashboard shows plain-language explanation only: *"Some quick-guessing patterns were detected. Encourage your child to read each question before answering."*

---

## 16. Core Gameplay Loops

### Primary Loop (daily, 8–15 minutes)
1. Open app → profile login → Archive Hall
2. Daily quest card: recommended zone + challenge count
3. Complete challenges → earn Sparks, attributes advance
4. "Spells in the Wild" screen: 1–2 real-world stories
5. Reflection prompt
6. Reward screen: Sparks, artifacts, rank progress
7. Return to Archive Hall

### Secondary Loop
- Unlock new regions by reaching rank thresholds
- Fill the Artifact Vault with items that have lore and narrative meaning
- Collect Field Journal entries across all knowledge points
- Unlock story chapter fragments between region unlocks

### Integrity Loop
- Honest play strengthens aura
- Shadow patterns trigger narrative feedback
- Recovery quests restore alignment
- Light Essence earned only through honest persistence

---

## 17. Focused Tournament — Tower of Ascension

Current active design: timed Reading Comprehension and Writing practice.

- Choose which enabled tests to include (default: RC + Writing)
- Full mode (official counts/times) or Practice mode (half questions, half time)
- Practice mode is adaptive by weak-topic focus only: it should target the child's lowest-mastery or unseen RC knowledge points while preserving tournament-grade ASET difficulty
- Practice mode must not become an easier Apprentice-style quiz; easier training belongs in Quest modes and Guided Reading
- All questions generated in one batch before any timer starts
- Per-section countdown: gold → amber at 5 min → crimson at 2 min
- Crystal navigator: filled = answered, empty = unanswered, flagged = skipped
- No feedback shown during exam
- Auto-submit on timeout
- Post-tournament: score reveal → full review with explanations → "Train this zone" links
- "Spells in the Wild" runs after tournament too, across enabled subjects tested
- Tournament answers may be scored during save for later review, but correctness, explanations, and correct answers must not be returned to the client until the tournament section/session is complete.
- On tournament completion, score-proportional Sparks should be applied to the profile, and RC question outcomes should contribute to subject stats and knowledge-point history.

---

## 18. User Profiles & Onboarding

### Multi-Profile System
- App opens to profile selection screen (character cards — one per child)
- Each profile: mage name, avatar colour (wizard robe), rank, total XP, aura alignment
- All tables keyed by `profileId` — completely isolated per child
- "Summon a new mage" → onboarding flow

### Onboarding
1. Enter mage name
2. Choose wizard robe colour (6 presets)
3. Brief cinematic: the Thinkering Quill flies in and lands in the child's hand
4. Tutorial quest: 3 questions, no stakes, introduces navigation

### Parent Dashboard (`/parent`, no PIN)
- All profiles side-by-side: rank, weekly XP, streak, aura state
- Per-profile drill-down: score history, attribute spider chart, knowledge point mastery map (colour-coded petals), badge shelf, Field Journal
- Set weekly session goal → shown as progress ring on kid's home screen
- Integrity report: plain-language summary, never raw score
- Read the child's Field Journal

---

## 19. Collectibles — Artifact Vault

| Category | Examples |
|---|---|
| Wands | Oak Wand, Crystal Staff, Ember Rod |
| Spellbooks | Tome of Patterns, Codex of Logic, Scroll of Reflection |
| Lenses | Truth Glass, Clarity Lens, Pattern Eye |
| Companions | Ink Owl, Logic Fox, Shadow-Recovered Raven |
| Cosmetics | Cloaks, room decorations, desk items |

All items tied to narrative meaning and rank milestones — not random drops. Each has `loreText` connecting it to a real-world concept or historical figure.

---

## 20. Badges ("Spells Mastered")

| Badge | Condition | Bronze | Silver | Gold |
|---|---|---|---|---|
| Pattern Prophet | AR Sparks | 50 ✦ | 200 ✦ | 500 ✦ |
| Logic Keeper | QR Sparks | 50 ✦ | 200 ✦ | 500 ✦ |
| Focus Bearer | RC Sparks | 50 ✦ | 200 ✦ | 500 ✦ |
| Story Weaver | CIIW sessions | 3 | 10 | 25 |
| Speed Caster | Questions < 45s | 10 | 50 | 150 |
| Perfect Potion | 100% quiz | 1 | 5 | 15 |
| Tournament Victor | Exam completed | 1 | 5 | 80%+ × 3 |
| Archivist's Promise | Daily streak | 7 days | 14 days | 30 days |
| Living Spell | Field Journal complete per topic | per topic | — | — |
| Shadow Recovered | Recovery quest | 1 | — | — |
| First Honest Spell | First correct without hints | once | — | — |

Badge earned → full-screen gold particle burst + modal with lore text.

---

## 21. Brand Identity

### Colour Palette

| Token | Hex | Usage |
|---|---|---|
| `midnight-blue` | `#0F1C3F` | App background |
| `ink-blue` | `#1E2E5A` | Card backgrounds, panels |
| `antique-gold` | `#B68A3A` | Primary accent, borders |
| `warm-gold` | `#E7C777` | Highlights, active states |
| `parchment` | `#EADFC8` | Text on dark backgrounds |
| `shadow-brown` | `#3A2A1D` | Shadow Drift UI elements |
| `arcane-glow` | `#F4E7B2` | XP bar, sparkle particles |

### Visual Aesthetic
Ancient magical manuscript · Luminous golden fog · Deep midnight blue · Antique bronze/gold frames · Floating runes and parchment textures · Grand mystical library atmosphere · Towering bookshelves fading into mist · Glowing floor sigils · Soft gold light beams

### UI Mood
Elegant but child-friendly · Premium storybook · Magical, not gothic horror

### Background Art Prompt
> Create a magical academy background for a children's learning app called Thinkering Quill. Use a central visual language inspired by an elegant enchanted feather quill with antique gold framing, deep midnight blue tones, warm glowing mist, arcane symbols, floating dust particles, parchment textures, and a grand mystical library atmosphere. Include towering bookshelves, glowing floor sigils, distant magical doorways, soft gold light beams, subtle rune circles, and a sense of wonder and learning. Tone: child-friendly, premium, cinematic, mysterious, hopeful — magical but not scary. Leave negative space for UI overlays.

---

## 22. Tech Stack (Confirmed)

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Next.js 16** (App Router) | Full-stack; API routes + React UI |
| Language | **TypeScript** | Type-safe, maintainable |
| UI runtime | **React 19** | Current app runtime and component model |
| Styling | **Tailwind CSS 4** | Custom palette tokens, rapid theming |
| Animation | **Framer Motion** | Magical transitions, particle effects |
| Database | **Prisma 7 + SQLite/libSQL adapter** | Local-first SQLite for development, Turso/libSQL-compatible path for deployment |
| AI — reasoning/coaching | **Gemini primary**, Anthropic/OpenAI helpers retained | RC generation, hints, writing coaching, Oracle, real-world stories |
| AI — images | **OpenAI image helper retained** | CIIW staged full-task prompt imagery where configured |
| Local generators | **Solver-backed QR + deterministic AR engines** | Avoid malformed objective answers and keep QR/AR correctness auditable |

### Key API Calls

| Feature | Call | Output |
|---|---|---|
| QR quest/tournament generation | Local solver-backed QR engine | Stimulus questions with verified options, answer, explanation, knowledgePointCode |
| AR quest/tournament generation | Local deterministic AR template engine | Structured visual grid/cell data rendered by React/SVG |
| Reading passage batch | Gemini chat() | JSON stimulus packs: passage/context + questions + evidence where needed |
| "Spells in the Wild" stories | Gemini chat() | 1-2 stories (150-200 words each) |
| CIIW skill lesson | Gemini chat() with local fallback templates | Skill explanation, strong/weak examples, short drill prompt |
| CIIW guided revision | Gemini chat() with local normalization/fallback | One strength + one revision instruction + optional model example |
| CIIW scene description | Gemini chat() | Text description for staged full-task prompts |
| CIIW prompt image | OpenAI image helper, when configured | PNG saved to public/writing-images/ |
| CIIW full-task review | Gemini chat() | Revision-first feedback for staged full compositions |
| Oracle explanation | Gemini stream/chat path | SSE or streamed explanation UI |
| Hint scrolls | Gemini chat() using persisted/preflighted questions | Cached by questionHash |

---

## 23. Database Schema Summary

```
Profile              — mage name, colour, rank, XP, attributes, aura, shadow score
QuizAttempt          — per-question: knowledgePointCode, firstChoiceCorrect, timeSpentMs, changedAnswer
ExamSession          — tournament sessions with status and scoring
ExamQuestion         — per-question data within a tournament
WritingSession       — CIIW: session type, target skill, prompt, drafts, revision prompt, feedback summary
KnowledgeMastery     — per profile × per knowledge point: masteryScore, masteryLevel, firstChoiceCorrect count
DailyActivity        — streak tracking, daily Sparks
Badge                — earned badges with tier
Artifact             — artifact catalogue (seeded)
ProfileArtifact      — junction: which profiles own which artifacts
IntegrityEvent       — signal log: eventType, severity, recoveryStatus
FieldJournalEntry    — saved "Spells in the Wild" stories + student answers
SubjectStat          — cumulative per-region stats
```

---

## 24. Key Screens

| Screen | Path | Purpose |
|---|---|---|
| Profile Login | `/login` | Character card selection |
| Onboarding | `/onboarding` | Name + colour + quill cinematic |
| Archive Hall | `/home` | Daily quest, region cards, rank ring |
| World Map | `/map` | Unlockable regions, story chapters |
| Quest Hub | `/quest/[region]` | Choose session length + difficulty |
| Challenge | `/quest/[region]/play` | Pre-generated questions + navigation |
| Tournament Setup | `/tournament` | Select tests + mode |
| Live Exam | `/tournament/[id]` | Timer + crystal navigator |
| Workshop of Runes | `/writing` | Writing coach: skill drills, guided writing, staged full tasks |
| Oracle | `/oracle` | SSE typewriter explanation |
| Spells in the Wild | (modal post-session) | Real world stories |
| Field Journal | `/journal` | All collected stories |
| Wizard's Tome | `/tome` | Progress, charts, mastery map |
| Artifact Vault | `/vault` | Collection browser |
| Shadow Vault | `/shadow` | Recovery quests |
| Parent Dashboard | `/parent` | All profiles + reports |

---

## 25. Safety, Ethics & Child Psychology

- Shadow is fantasy symbolism — never moral condemnation
- Redemption always available, never time-locked
- No public leaderboards, no cross-child comparison
- No frightening imagery (Shadow Vault is mysterious, not horror)
- Parent dashboard shows only: plain-language summaries, no raw scores
- No content access blocked due to aura state
- Integrity signals require patterns, never single events

---

## 26. Non-Functional Requirements

- Runs fully locally (macOS, browser-based, 2017 iMac or better)
- Internet required only for AI API calls (Gemini/OpenAI image helper, plus any retained provider helpers)
- Responsive design: desktop + tablet primary; mobile secondary
- No external accounts required (no sign-up, no cloud sync in MVP)
- Offline caching for generated questions within a session
- Generated prompt images saved locally immediately when image generation is used (provider URLs may expire)
- All AI calls include graceful fallback if API unavailable

---

## 27. MVP Roadmap

### Phase 1 — Foundation
- Environment setup (Node.js, Next.js, Prisma, Tailwind)
- Design system tokens + base layout
- Profile login + onboarding
- Archive Hall home screen
- One complete quest zone
- Basic XP + rank system

### Phase 2 — Core Learning Loop
- Active quest and writing zones (RC, CIIW)
- 80/20 adaptive session composition
- Mastery tracking + KnowledgeMastery table
- Per-question analytics
- "Spells in the Wild" + Field Journal
- Reflection prompts
- Writing coaching loop: skill drill + guided writing + staged full task

### Phase 3 — Integrity + Recovery
- Shadow Drift signal tracking
- Aura state machine
- Shadow Vault + restoration quests
- Parent dashboard with integrity report

### Phase 4 — Focused Tournament + Polish
- Tower of Ascension (focused RC + Writing tournament)
- World map with unlock animations
- Artifact Vault + collectibles
- Framer Motion transitions + particle effects
- Badge system complete

### Phase 5 — Depth
- Oracle (Ask the Oracle)
- Story chapter fragments
- "Spells in the Wild" story bank expansion
- Sound design (optional)
- Analytics and balancing

---

## 28. Success Metrics

### Learning
- First-choice accuracy improvement per knowledge point over time
- Hint usage reduction over time
- Mastery level distribution across knowledge points
- Reflection completion rate

### Engagement
- Daily session completion rate
- Field Journal entries collected per profile
- Streak length distribution
- Return rate after "Spells in the Wild" screen

### Integrity
- Shadow Drift trigger rate (false-positive monitoring)
- Recovery quest completion rate
- Post-recovery accuracy improvement

### Delight
- CIIW skill drill completion rate
- CIIW revision completion rate
- CIIW full-task submission rate
- "Spot the spell" answer rate in Field Journal
- Artifact collection rate

---

## 29. Open Questions (Resolved)

| Question | Decision |
|---|---|
| Age band for MVP? | Year 5 (age 10–11), WA GATE prep |
| Web, mobile, or tablet? | Web-first (local), responsive for tablet |
| Node.js or Python backend? | Next.js (Node.js) — install Node via brew |
| WA GATE or broader content? | WA GATE = first content region of broader platform |
| Shadow mechanic in MVP? | Yes — Shadow Drift (softened name) included |
| QR difficulty coefficient? | ⭐⭐⭐ 3 (same as RC) |
| "Dark Mage" naming? | Renamed to "Shadow Drift" in all child-facing copy |
| CIIW reward style? | Random and generous — surprise box mechanic |
| Abstract Reasoning rendering? | SVG grids generated from structured JSON — no images needed |
| Hints cost model? | Quill Energy 🪶 (not gold coins) |
| Reflection timing? | Post-session only — never mid-question (preserves flow) |

---

*This document supersedes all previous versions of the Thinkering Quill PRD.*
*Last updated: based on full design review conversation, April 2026.*
