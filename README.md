# study-thing

A personal study app for **Calculus 1** and **Linear Algebra**. Lessons are written in MDX with LaTeX, and they include interactive simulations and practice problems with answer checking. Progress syncs through a Supabase login.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit + content tests
npm run build    # production build in dist/
```

The app works without any setup. Without Supabase configured, every lesson, simulation and answer check works, and only saving progress is off.

## Turn on login and progress sync (Supabase, free)

1. Create a project at <https://supabase.com>.
2. In the dashboard, open **SQL Editor**, paste `supabase/schema.sql`, and run it. It creates the `progress` table with row-level security, so each user sees only their own rows.
3. Copy `.env.example` to `.env` and fill in the two values from **Project Settings → API Keys** (use the publishable key; never put the secret key here):
   ```
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable key, sb_publishable_...>
   ```
4. Under **Authentication → URL Configuration**, add `http://localhost:5173` to the redirect URLs. When you deploy, also add the deployed URL.
5. Restart `npm run dev`. Click **Log in**, enter your email, and open the link that arrives.

Supabase's built-in email is for testing: it sends only about 2 emails an hour. Before other people use the app, set up your own SMTP provider in the Supabase auth settings.

Free Supabase projects pause after about a week with no activity. To un-pause one, open its dashboard. No data is lost.

## Deploy (Vercel, free)

1. Push the repo to GitHub and import it in Vercel. Vercel detects the Vite framework preset.
2. Add the same two `VITE_SUPABASE_*` environment variables in the Vercel project settings.
3. Add the Vercel URL to the Supabase redirect URLs (step 4 above).

`vercel.json` rewrites every path to `index.html` so that deep links like `/linalg/05-...` work.

## Writing lessons

Each lesson is one file: `content/<course>/<NN-slug>.mdx`, where the course is `calc1` or `linalg`. The app finds new files automatically.

```mdx
---
title: Norms and distances
order: 4          # position in the course
unit: Vectors     # optional: groups lessons on the course page
week: 2           # optional: shows a "Week 2" badge
---

Inline math $\|x\|_2$ and display math:

$$
\|x\|_p = \Big(\sum_k |x_k|^p\Big)^{1/p}
$$

<Example title="Unit balls">
Worked example, hidden until opened.
</Example>

<Problem id="linalg-norms-1" type="number" answer="7">
Compute $\|[3,-4,0]\|_1$.

<Solution>
$|3| + |-4| + |0| = 7$.
</Solution>
</Problem>

<MatrixTransform matrix={[[2,1],[1,2]]} show={['eigen']} />
```

- **Problem types:**
  - `number`: also accepts `1/2`, `pi/4` and `sqrt(2)`.
  - `expr`: a function of `x`, compared numerically.
  - `vector`: written `[1,2]`.
  - `matrix`: written `[1,2;3,4]`.
  - `self`: proofs. There's no answer box; you reveal the solution and click **I got it**.
- **Problem ids:** every problem `id` must be unique across all lessons.
- **Solutions:** put worked solutions in a `<Solution>` child, not in an attribute. MDX reads braces inside attributes as JavaScript, so LaTeX there breaks.
- **Content test:** `npm test` checks that every `answer` parses as its declared type and that ids are unique.
- **Course material:** keep source PDFs in `DEV_CONTENTS/`. That folder is git-ignored because it holds copyrighted course material.
