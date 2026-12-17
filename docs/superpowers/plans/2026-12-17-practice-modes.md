# Practice Modes (Timed Exercises + Mock Exams) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Practice page with timed exercises (one problem at a time, 3 min each) and mock exams (10 random questions, 90 min, graded on submit), built from the problems already in the lessons.

**Architecture:** A Vite `?problems` query compiles only a lesson's `<Problem>` blocks into a lazy chunk; a practice page renders that chunk with a `Problem` override that shows just the drawn ids. Problem metadata (id, type, answer) rides in the existing `?meta` output so pools, drawing and grading need no problem bodies. `Problem` reads a new `PracticeContext` to switch between lesson, timed and exam behaviour. Exam state lives in localStorage keyed on deadlines, so reloads resume.

**Tech Stack:** Vite + React 19 + TS, react-router-dom, @mdx-js/rollup + @mdx-js/react, mathjs (`checkAnswer`), vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-17-practice-modes-design.md`

## Global Constraints

- Timed: counts 5 / 10 / 20; 180 s per problem; skippable; instant checking as in lessons.
- Exam: 10 questions; 5400 s (90 min); warning at 300 s left; auto-submit at 0; no pause; no Check, no right/wrong, no solution before submit.
- Midterm pool = lessons whose `order` ≤ the `order` of the course's lesson whose slug contains `midterm-review` (calc1: `10-midterm-review`, linalg: `14-midterm-review`). Final pool = every lesson of the course.
- Correct answers call the existing `save(id, 'correct')`; nothing ever lowers a status.
- localStorage keys: `study-exam-active`, `study-practice-history` (history capped at 50, newest first). Storage that throws or holds bad JSON reads as empty; writes that throw are ignored.
- The main bundle must not gain problem bodies or mathjs: practice pages are lazy routes like `Welcome`.
- No sims in practice. No Supabase sync of history.
- Styling follows `src/styles.css` tokens (`--accent`, `--correct`, `--wrong`, `--fs-*`, `--ease-out`); reduced-motion fallbacks for any new animation.
- Do not commit; the user commits.

## Review Focus

- **Reload or return after the deadline mid-exam:** same questions and typed answers come back; if the deadline passed while away, the exam opens already submitted with the saved answers. Test in Task 7.
- **Pool smaller than the request** (one unit with 3 problems, 10 asked): draws all 3 and the setup screen says "Only 3 problems in these units"; a pool of 0 disables Start. Tests in Tasks 3 and 5.
- **Exam answer leak:** pressing Enter in an exam input checks nothing and shows nothing; no "Show solution" before submit. Test in Task 4.
- **Background tab / throttled timers:** clocks are computed from stored deadlines, never by counting ticks. Test in Task 3 (`secondsLeft`) and Task 6.
- **Corrupt or blocked localStorage:** practice page and exam page load as if nothing was stored. Test in Task 3.

---

### Task 1: Problem metadata in `?meta`

**Files:**
- Modify: `src/lib/lessonMeta.ts`, `src/lib/content.ts`
- Test: `src/lib/content.test.ts`

**Interfaces:**
- Produces: `type ProblemMeta = { id: string; type: AnswerType | 'self'; answer: string }` (export from `lessonMeta.ts`; import `AnswerType` as a type only, so the file stays import-free at runtime); `extractProblems(raw: string): ProblemMeta[]`; `LessonMeta.problems: ProblemMeta[]`; `Lesson.problems: ProblemMeta[]`. `problemIds` stays (derive it from `problems`).

- [ ] **Step 1: Write the failing test** in `content.test.ts`:

```ts
test('extractProblems reads id, type and answer, defaulting like <Problem>', () => {
  expect(extractProblems('<Problem id="a-1" type="number" answer="4">x</Problem>\n<Problem answer="x^2" id="a-2">y</Problem>\n<Problem id="a-3" type="self">z</Problem>'))
    .toEqual([{ id: 'a-1', type: 'number', answer: '4' }, { id: 'a-2', type: 'expr', answer: 'x^2' }, { id: 'a-3', type: 'self', answer: '' }])
})
test('every lesson problem has metadata matching its id list', () => {
  for (const l of allLessons) expect(l.problems.map((p) => p.id)).toEqual(l.problemIds)
})
```

- [ ] **Step 2:** `npx vitest run src/lib/content.test.ts` → FAIL (`extractProblems` not exported).
- [ ] **Step 3:** Implement `extractProblems` (match each `<Problem\b[^>]*>` opening tag, read `id`, `type`, `answer` attributes in any order) and add `problems` to `lessonMeta()`, `Lesson` and the `courses` builder; re-export `extractProblems` from `content.ts` like the other parsers.
- [ ] **Step 4:** `npx vitest run src/lib` → PASS; `npx tsc -p . --noEmit` → clean.

---

### Task 2: `?problems` lesson chunks

**Files:**
- Modify: `vite.config.ts`, `src/lib/lessonMeta.ts`, `src/lib/content.ts`
- Test: `src/lib/problems.render.test.tsx` (new)

**Interfaces:**
- Consumes: `Lesson` from Task 1.
- Produces: `extractProblemBlocks(raw: string): string` in `lessonMeta.ts` (every `<Problem …>…</Problem>` block, joined by blank lines); `Lesson.loadProblems: () => Promise<{ default: ComponentType }>` in `content.ts`.

- [ ] **Step 1: Write the failing test:**

```tsx
test('a lesson problems chunk renders all its problems and none of its prose', async () => {
  const l = getLesson('calc1', '10-midterm-review')!
  const { default: Body } = await l.loadProblems()
  const seen: string[] = []
  render(<MDXProvider components={{ ...mdxComponents, Problem: (p: { id: string }) => (seen.push(p.id), null) }}><Body /></MDXProvider>)
  expect(seen).toEqual(l.problemIds)
  expect(document.body.textContent).not.toContain('What to know')
})
```

- [ ] **Step 2:** `npx vitest run src/lib/problems.render.test.tsx` → FAIL (`loadProblems` undefined).
- [ ] **Step 3:** In `vite.config.ts` add a `lesson-problems` plugin (`enforce: 'pre'`) whose `load` answers `<file>.mdx?problems` with `extractProblemBlocks(await readFile(file))` (+ `addWatchFile`), and let the MDX wrapper's `transform` compile ids ending in `?problems` (it currently skips every id containing `?`). In `content.ts` glob `'/content/**/*.mdx'` with `{ query: '?problems' }` (lazy) and set `loadProblems` per lesson.
- [ ] **Step 4:** test → PASS; `npx vite build` → succeeds, one `*-…js` chunk per lesson's problems, and the `index-*.js` size within 2 kB of before plus the Task 1 metadata.

---

### Task 3: Practice logic and storage

**Files:**
- Create: `src/lib/practice.ts`
- Test: `src/lib/practice.test.ts`

**Interfaces:**
- Consumes: `courses`, `Lesson`, `ProblemMeta`.
- Produces:
  - constants `TIMED_COUNTS = [5, 10, 20]`, `TIMED_SECONDS = 180`, `EXAM_QUESTIONS = 10`, `EXAM_SECONDS = 5400`, `EXAM_WARN_SECONDS = 300`
  - `type PoolItem = ProblemMeta & { course: string; slug: string; lessonTitle: string; unit?: string }`
  - `type ExamScope = 'midterm' | 'final'`
  - `unitsOf(course: Course): string[]` (in lesson order, unique)
  - `poolForUnits(course: Course, units: string[]): PoolItem[]`, `poolForExam(course: Course, scope: ExamScope): PoolItem[]`
  - `draw<T>(items: T[], n: number, rand?: () => number): T[]` (unbiased shuffle, returns `min(n, items.length)` distinct items)
  - `secondsLeft(endsAt: number, now: number): number` (whole seconds, never below 0)
  - `formatClock(seconds: number): string` (`'2:05'`, `'1:30:00'`)
  - `type ActiveExam = { course: string; scope: ExamScope; ids: string[]; startedAt: number; endsAt: number; answers: Record<string, string>; selfMarks: Record<string, boolean>; submittedAt?: number; resultId?: number }`
  - `loadActiveExam(): ActiveExam | null`, `saveActiveExam(e: ActiveExam): void`, `clearActiveExam(): void`
  - `type PracticeResult = { id: number; mode: 'timed' | 'exam'; course: string; label: string; score: number; total: number; seconds: number }` (`id` = finish time in ms)
  - `loadHistory(): PracticeResult[]`, `addResult(r: PracticeResult): void`, `updateResult(id: number, patch: Partial<PracticeResult>): void`
  - `gradeExam(items: PoolItem[], e: ActiveExam): Record<string, 'correct' | 'wrong' | 'blank' | 'unmarked'>` (uses `checkAnswer`; `self` items read `selfMarks`)

- [ ] **Step 1: Write the failing tests:**
  - `draw` with `n` > length returns all items once each; with a seeded `rand` returns `n` distinct items.
  - `poolForExam(calc1, 'midterm')` includes `calc1-10-1` and excludes every problem from lessons with `order > 10`; `'final'` length equals the course's total problem count.
  - `poolForUnits(calc1, ['Functions'])` only has items whose `unit` is `'Functions'`.
  - `secondsLeft(10_500, 0) === 10`, `secondsLeft(0, 5000) === 0`; `formatClock(125) === '2:05'`, `formatClock(5400) === '1:30:00'`.
  - `localStorage.setItem('study-exam-active', '{bad')` → `loadActiveExam() === null`; `localStorage.setItem('study-practice-history', '"x"')` → `loadHistory()` is `[]`.
  - `addResult` 51 times → `loadHistory()` has 50, newest first; `updateResult` changes only the matching id.
  - `gradeExam`: `'4'` against answer `'2*2'` (number) → `correct`; `''` → `blank`; self item with no mark → `unmarked`, with `true` → `correct`.
- [ ] **Step 2:** `npx vitest run src/lib/practice.test.ts` → FAIL.
- [ ] **Step 3:** Implement `practice.ts` to the interfaces above.
- [ ] **Step 4:** test → PASS.

---

### Task 4: `Problem` in practice modes

**Files:**
- Create: `src/lib/practiceContext.ts`
- Modify: `src/components/Problem.tsx`
- Test: `src/components/Problem.test.tsx`

**Interfaces:**
- Produces:

```ts
export type PracticeValue =
  | { mode: 'timed'; onCheck: (id: string, ok: boolean) => void }
  | { mode: 'exam'; submitted: boolean; answers: Record<string, string>; setAnswer: (id: string, value: string) => void; setSelfMark: (id: string, ok: boolean) => void; selfMarks: Record<string, boolean> }
export const PracticeContext: React.Context<PracticeValue | null>  // default null = lesson behaviour
```

- Behaviour:
  - **null:** unchanged.
  - **timed:** unchanged UI; after every check without a parse error, call `onCheck(id, ok)`.
  - **exam, not submitted:** input value is `answers[id] ?? ''` and typing calls `setAnswer`; preview and format hint stay; no Check button; submitting the form does nothing; no result line text; no solution row; no Solved/Tried badges; `self` problems show "You'll mark this one yourself after submitting."
  - **exam, submitted:** input `readOnly`; result line shows "Correct ✓", "Not correct" or "No answer" from `checkAnswer`; "Show solution" available; `self` problems show "I got it" / "I didn't" which call `setSelfMark` (the chosen one is `aria-pressed`).

- [ ] **Step 1: Write the failing tests** (wrap in `PracticeContext.Provider`):
  - exam, not submitted: typing `4` calls `setAnswer('p', '4')`; pressing Enter → no `role="status"` text, `save` not called; no button named `Show solution`; no button named `Check`.
  - exam, submitted with `answers: { p: '4' }`, `answer="2*2" type="number"` → text `Correct ✓`; input is readOnly; `Show solution` present.
  - exam, submitted, `type="self"` → clicking `I got it` calls `setSelfMark('p', true)`.
  - timed: typing a correct answer and pressing Enter calls `onCheck('p', true)` and `save('p', 'correct')`.
- [ ] **Step 2:** `npx vitest run src/components/Problem.test.tsx` → new tests FAIL, old ones pass.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** test → all PASS.

---

### Task 5: Practice page, problem slot, route and nav

**Files:**
- Create: `src/components/PracticeProblem.tsx`, `src/pages/PracticePage.tsx`
- Modify: `src/App.tsx` (lazy route `/practice`, `/practice/timed`, `/practice/exam`; "Practice" link after "Connections" in `TopBar`; tab titles "Practice · Study"), `src/styles.css`
- Test: `src/pages/PracticePage.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–4.
- Produces:
  - `PracticeProblem({ item }: { item: PoolItem })`: loads `getLesson(item.course, item.slug)!.loadProblems` (one `lazy` per lesson, cached in a module-level `Map`) and renders it in `MDXProvider` with `mdxComponents` plus `Problem: (p) => p.id === item.id ? <Problem {...p} /> : null`, inside `Suspense` with `<Loading />`.
  - Navigation contract: Start timed → `navigate('/practice/timed', { state: { ids: string[], course: string, label: string } })`. Start exam → `saveActiveExam({...})` with `ids` from `draw(poolForExam(...), EXAM_QUESTIONS)`, `startedAt = now`, `endsAt = now + EXAM_SECONDS*1000`, then `navigate('/practice/exam')`.
- Page content: h1 "Practice"; **Timed exercises** form (course radio, unit checkboxes all on by default, count radio 5/10/20, available count line, Start); **Mock exam** form (course radio, Midterm/Final radio, "10 questions · 90 minutes · no feedback until you submit", Start); when `loadActiveExam()` is unsubmitted and not expired: "Resume exam · m:ss left" link and "Abandon" button (clears it) instead of Start; **Recent results** list from `loadHistory()` (date, label, `score/total`, time), hidden when empty.

- [ ] **Step 1: Write the failing tests:**
  - `/practice` shows headings `Timed exercises` and `Mock exam`; the top bar has a `Practice` link.
  - Unchecking every unit disables the timed Start button; with only `Functions` checked and count 20, text `Only N problems in these units` appears (N = pool size).
  - Clicking exam Start stores an active exam with 10 ids, all from the midterm pool, and lands on `/practice/exam`.
  - With an unsubmitted active exam stored, the page shows `Resume exam` and no exam Start button.
- [ ] **Step 2:** `npx vitest run src/pages/PracticePage.test.tsx` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** test → PASS; `npx vite build` → `PracticePage-*.js` is its own chunk and `index-*.js` grew < 3 kB.

---

### Task 6: Timed session

**Files:**
- Create: `src/pages/TimedPage.tsx`
- Modify: `src/App.tsx` (route element), `src/styles.css`
- Test: `src/pages/TimedPage.test.tsx`

**Interfaces:**
- Consumes: route state `{ ids, course, label }` (no state → `<Navigate to="/practice" replace />`); `PracticeProblem`; `PracticeContext` `timed`; `TIMED_SECONDS`, `secondsLeft`, `formatClock`, `addResult`.
- Behaviour: "Problem k of n" and a `role="timer"` clock computed from a per-problem deadline (`Date.now()` at show + 180 s), ticking with a 250 ms interval. A correct check stops the clock and shows a focused "Next problem" button; "Skip" is always available; at 0 the problem is marked out of time and "Next problem" shows. After the last: summary with `score/n`, total time, and a row per problem (lesson title linking to `/:course/:slug`, Solved / Skipped / Out of time, seconds used); `addResult({ mode: 'timed', … })` once. "Practise again" → `/practice`.

- [ ] **Step 1: Write the failing tests** (`vi.useFakeTimers({ shouldAdvanceTime: true })`):
  - No route state → lands on `/practice`.
  - With two ids: skip both → summary shows `0/2` and two `Skipped` rows; history has one timed entry.
  - Advancing time 181 s on the first problem shows `Out of time` and a `Next problem` button.
- [ ] **Step 2:** `npx vitest run src/pages/TimedPage.test.tsx` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** test → PASS.

---

### Task 7: Mock exam

**Files:**
- Create: `src/pages/ExamPage.tsx`
- Modify: `src/App.tsx` (route element), `src/styles.css`
- Test: `src/pages/ExamPage.test.tsx`

**Interfaces:**
- Consumes: `loadActiveExam`/`saveActiveExam`/`clearActiveExam`, `gradeExam`, `addResult`/`updateResult`, `PracticeContext` `exam`, `PracticeProblem`, `useProgressContext().save`.
- Behaviour:
  - No active exam → `<Navigate to="/practice" replace />`.
  - Sticky bar: `role="timer"` clock from `endsAt`; jump list of 10 buttons ("Question k", answered ones marked) that scroll to and focus each question; Submit.
  - Questions as "Question k" sections; lesson names hidden until submitted.
  - Every answer change and self mark is written through `saveActiveExam`.
  - Submit with blanks asks inline "N unanswered. Submit anyway?" (Submit / Keep going). Remaining ≤ 300 s shows a one-time `role="alert"` "5 minutes left". At 0, or on load when `endsAt` has passed, it submits without asking.
  - Submitting: set `submittedAt`, grade, `save(id, 'correct')` for correct and `save(id, 'attempted')` for wrong; `addResult({ mode: 'exam', label: 'Calculus 1 midterm', … })` and store its `id` as `resultId`. Self marks after submit `save` correct ones and `updateResult(resultId, { score })`.
  - Submitted view: score `x/10` and time used at top, each question shows its lesson link and `Problem`'s submitted state; "Back to practice" clears the active exam.

- [ ] **Step 1: Write the failing tests:**
  - No stored exam → lands on `/practice`.
  - Stored exam with `answers: { [id0]: '<its correct answer>' }` renders that value in question 1's input (reload resume).
  - Stored exam with `endsAt` in the past opens submitted: score text present, `save` called with `'correct'` for `id0`, history has one exam entry.
  - Submit with blanks shows `9 unanswered` and only submits after `Submit anyway`.
  - Advancing to 299 s left shows the alert `5 minutes left`.
- [ ] **Step 2:** `npx vitest run src/pages/ExamPage.test.tsx` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** test → PASS.

---

### Task 8: Whole-app check

- [ ] **Step 1:** `npx tsc -p . --noEmit` → clean; `npx vitest run` → all pass.
- [ ] **Step 2:** `npx vite build`; compare `index-*.js` with the pre-feature 496.8 kB: growth ≤ 15 kB (metadata + links).
- [ ] **Step 3:** In Edge via `vite preview`: run a 5-problem timed set (solve one, skip one, let one time out); start a midterm exam, type two answers, reload (answers kept, clock continued), submit, self-mark a "show that" question, check `/practice` history and the lesson page's solved ticks; repeat one pass in dark mode and at 390 px width.
