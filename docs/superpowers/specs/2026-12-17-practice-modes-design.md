# Practice modes: timed exercises and mock exams

Approved 2026-12-17 (short design, as stated in conversation).

## Intent

Practise under time pressure before the real midterm and final (the problems mirror the course's exercise sets). Two modes on a new **Practice** page, reached from the top bar.

## Goals

- **Timed exercises**: pick course, units, and a count (5 / 10 / 20). Problems come one at a time, 3 minutes each, checked instantly as in lessons, skippable. End: score, time per problem, links to the lesson behind each miss.
- **Mock exam**: pick course and Midterm or Final. 10 random questions, 90 minutes, all on one page with a jump list. No feedback or solutions until submit. Auto-submit at 0, warning at 5 minutes left. No pause. Answers saved as typed, so a reload loses nothing. After submit: score, right/wrong per question, solutions; "show that" (`type="self"`) questions are self-marked.
- Correct answers count toward lesson progress (existing `save(id, 'correct')`; statuses only go up).
- Past scores kept in this browser (localStorage).

## Non-goals

- Sims in practice or exams.
- Syncing practice history to Supabase.
- Weighting, difficulty levels, or hand-picked exam papers.

## Anti-goals

- Exam mode leaking answers early (no Check, no solution, no right/wrong before submit).
- A reload or accidental navigation losing an exam in progress.
- Making lesson pages heavier: lesson bundles and the main bundle stay as they are.

## Constraints found

- 341 problems live inside lesson MDX. Every `<Problem>` block is self-contained (it uses only `<Problem>` and `<Solution>`; no lesson has `import` lines), so a block can be cut out and compiled on its own.
- Answer checking uses mathjs (`src/lib/checkAnswer.ts`), already split out of the main bundle with `mdxComponents`.
- Each course has a midterm review lesson; its `order` marks the midterm boundary.

## Approaches

- **A. Timer on the existing review lessons.** Cheapest; the same questions on every retake. Rejected: retakes stop being practice.
- **B. Random draw from chosen units (picked).** Fresh exam each time. Needs problems pulled out of lessons.
  - B1 (picked): a Vite `?problems` query on each lesson returns only its `<Problem>` blocks compiled as MDX, one lazy chunk per lesson. Practice renders that module with a `Problem` override that shows only the selected ids.
  - B2: one module per problem. Rejected: 341 tiny chunks and a virtual-module index for no user-visible gain.

## Decided how

- Problem metadata (`id`, `type`) per lesson joins the existing `?meta` output (`src/lib/lessonMeta.ts`), so the Practice setup screen can count and filter without loading problem bodies.
- Midterm pool = lessons with `order` up to the course's midterm review lesson; Final = all lessons.
- Exam state (ids, start time, end time, answers) in localStorage, so the timer keeps running across reloads and closing the tab doesn't stop it.
- `Problem` reads a practice context: in exam mode before submit it shows only the input, preview and format hint, and reports the typed answer; after submit it shows the result and solution (self-mark buttons for `self`). In timed mode it behaves as in lessons and reports each check.

## Left to the builder

- Exact screens and copy, within the existing visual language.
- Whether a skipped timed problem can be revisited before the end.
