# Study app: Calculus 1 + Linear Algebra

## Context
Personal learning web app for you (single user). Two courses to start: Calculus 1 and Linear Algebra. Each lesson mixes LaTeX text, worked examples, interactive simulations, and practice problems with answer checking. Progress syncs across devices via login. The lesson content will come from PDFs you send later, so this phase builds the app and one sample lesson per course. Lessons converted from the PDFs come in a later pass. The repo is empty apart from README.md.

Your choices: online with login/sync, practice problems with answer checking plus progress tracking, and I pick the stack.

## Approach (my call)
- **Vite + React + TypeScript** single-page app, deployed as a static site (Vercel or Netlify free tier).
- **Supabase** handles login and the database. With row-level security the browser talks to it directly, so we write no backend code.
  - Rejected: Next.js with our own auth and database. It works, but it means more code to own for one user.
  - Rejected: Firebase. Equivalent features, but Postgres and SQL are easier to inspect.
- **MDX** for lessons: Markdown files that can embed React components. LaTeX via `remark-math` + `rehype-katex` (KaTeX).
- **Mafs** for interactive 2D math (graphs, draggable points, vectors, matrix transforms). **mathjs** for parsing and checking answers.
- Login: Supabase email magic link. No password and no OAuth app to set up.

## Structure
```
content/
  calc1/   01-limits.mdx, ...        # frontmatter: title, order
  linalg/  01-vectors.mdx, ...
src/
  main.tsx, App.tsx                  # routes: / (courses + progress), /:course, /:course/:lesson
  lib/supabase.ts                    # client from VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
  lib/progress.ts                    # load/save progress rows; useProgress() hook
  lib/checkAnswer.ts                 # numeric (tolerance) + expression equivalence
  components/  Problem.tsx, Example.tsx, Login.tsx
  sims/calc/   TangentLine.tsx, RiemannSum.tsx, LimitZoom.tsx
  sims/linalg/ MatrixTransform.tsx, LinearCombination.tsx, Eigenvectors.tsx
supabase/schema.sql
```
- The course and lesson lists come from `import.meta.glob('/content/**/*.mdx')` plus frontmatter. There is no hand-written index, so adding a lesson means adding a file.
- MDX components are available in every lesson via `MDXProvider`, so lessons use `<Problem>`, `<Example>`, `<RiemannSum />` with no imports.

## Lesson authoring (what the PDF conversion targets)
```mdx
---
title: Limits
order: 1
---
The limit $\lim_{x\to a} f(x) = L$ means ...

<LimitZoom fn="sin(x)/x" a={0} />

<Example title="Factor and cancel">
$$\lim_{x\to 2}\frac{x^2-4}{x-2} = \lim_{x\to 2}(x+2) = 4$$
</Example>

<Problem id="calc1-limits-1" answer="4" type="number">
Compute $\lim_{x\to 2}\frac{x^2-4}{x-2}$.
</Problem>

<Problem id="calc1-deriv-3" answer="2*x*cos(x^2)" type="expr">
Differentiate $\sin(x^2)$.
</Problem>
```
- `<Problem>` has a text input with a live KaTeX preview (`math.parse(input).toTex()`), Check, and Reveal solution (solution passed as children/slot). It saves the result to progress.
- Answer types: `number` (relative tolerance 1e-6), `expr` (equal at ~10 random points, checked with mathjs), `vector`/`matrix` (entry-wise numeric, input like `[1,2;3,4]`).
- shortcut: answers ship in the client bundle, so anyone can read them in devtools. That's fine for a personal app; move checking server-side if it ever becomes multi-user.

## Progress / database
`supabase/schema.sql`:
```sql
create table progress (
  user_id uuid references auth.users not null default auth.uid(),
  item_id text not null,            -- problem id or "lesson:<course>/<slug>"
  status text not null check (status in ('attempted','correct','done')),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table progress enable row level security;
create policy own_rows on progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
```
- Upsert on each check or "Mark lesson done". The home page shows per-course completion: problems correct / total, and lessons done.
- When logged out, the app is still readable but nothing is saved. A banner prompts you to log in.

## Initial simulations
- Calculus: secant → tangent slider (derivative), Riemann sums (n, left/right/mid, error shown), limit zoom (ε-δ band around a point).
- Linear algebra: 2×2 matrix transform (drag î/ĵ, grid deforms, determinant as signed area), linear combinations/span (sliders for a, b in a·v + b·w), eigenvector finder (rotate a vector and see when Av ∥ v).
- Each sim takes props (function string, matrix) so lessons reuse them. More get added when the PDFs show what's needed.

## Steps
1. Scaffold the Vite React TS app; add `@mdx-js/rollup`, `remark-math`, `rehype-katex`, `katex`, `remark-frontmatter`, `remark-mdx-frontmatter`, `mafs`, `mathjs`, `@supabase/supabase-js`, `react-router-dom`, `vitest`.
2. Routing, course/lesson listing from the glob, lesson page layout with prev/next links.
3. `checkAnswer.ts` + Vitest tests (equivalent forms like `2x cos(x^2)` vs `2*cos(x^2)*x`, wrong answers, tolerance, malformed input → "can't parse", not a crash).
4. `Problem`, `Example` components; the 6 simulations.
5. Supabase: schema.sql, login page, `useProgress`, home-page progress.
6. One sample lesson per course that uses everything.
7. Deploy config (Vercel), and a README section on setup (create a Supabase project, run schema.sql, set two env vars, add the site URL to Supabase auth redirect URLs).
8. Later: convert your PDFs into `content/*.mdx` lessons.

## You'll need to do
- Create a free Supabase project and a Vercel account, and paste the URL and anon key into `.env` / Vercel env vars. I can't create accounts for you.
- Note: Supabase free projects pause after ~1 week of no activity. You un-pause them from the dashboard, and no data is lost.

## Verification
- `npm test`: answer-checker unit tests pass.
- `npm run dev`: open both sample lessons. LaTeX renders (inline and display), all 6 sims respond to dragging/sliders, and right/wrong answers give correct feedback.
- Log in by magic link, solve a problem, open the site in another browser and log in: progress shows there. Log in as a second test email and confirm you can't see the first user's rows (RLS check).
- `npm run build` succeeds; the deployed URL works and login redirects back correctly.

## Out of scope for now
- 3D visualizations (e.g. span in ℝ³). Mafs is 2D only; add three.js later if the Linear Algebra PDF needs it.
- Spaced repetition, notes, search, dark mode toggle, offline mode.
