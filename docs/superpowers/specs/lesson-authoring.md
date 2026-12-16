# Lesson authoring guide

Lessons are MDX files: `content/<course>/<NN>-<slug>.mdx`. Slugs, units, weeks, sources and sims for each lesson are fixed in:
- `docs/superpowers/specs/2026-12-16-calc1-course-design.md` (course `calc1`)
- `docs/superpowers/specs/2026-12-16-linalg-course-design.md` (course `linalg`). Its slugs are pinned in the Calculus design doc's "Linear Algebra slugs" table.

## Frontmatter

```
---
title: Linear approximation and implicit differentiation
order: 7
unit: Applications of differentiation
week: 4          # linalg only: the week in the design table
---
```

`order` is the lesson number. `unit` must match the design table exactly, because lessons are grouped by it.

## Shape of a lesson

1. **`# Title`**, then 1–2 sentences: what this lesson is about and why it matters.
2. **Sections (`##`)** that follow the lecture's order. Explain in your own words: paraphrase the slides, never paste them. Put definitions and theorems in LaTeX. Use inline `$...$` and display `$$...$$` with the `$$` on their own lines.
3. **Examples.** Give at least one `<Example title="...">` per main idea, worked step by step. Prefer the lecture's own examples.
4. **Simulations.** Place each sim right after the idea it shows, with one sentence telling the student what to try ("Drag x₀ towards 0 and watch…"). Props are in the component files under `src/sims/**` and in the sim specs.
5. **Problems.** Write 4–6 per lecture lesson, mostly from the official exercise sets (cite them, e.g. "(Set 5–6 #4a)"). Review lessons have 8–12, mixed across their unit.
6. **`## Key takeaways`**: 3–5 bullets.

Do **not** add `<Connection>` callouts. They are added in a later pass, once the lessons on both sides exist.

## Problems

```mdx
<Problem id="calc1-07-2" type="expr" answer="7/4 + x/4">
Find the linearization $L(x)$ of $f(x)=\sqrt{x+3}$ at $a=1$.

<Solution>
$f(1)=2$ and $f'(x)=\frac{1}{2\sqrt{x+3}}$, so $f'(1)=\tfrac14$. Hence $L(x)=2+\tfrac14(x-1)=\tfrac74+\tfrac x4$.
</Solution>
</Problem>
```

- **Ids** are `<course>-<NN>-<k>`, with k counting 1, 2, 3, … within the lesson. They are never reused.
- **Types:**
  - `number`: a single value. Fractions, `pi`, `e`, `sqrt()` and `log()` are allowed.
  - `expr`: a function of `x` only.
  - `vector`: `[a, b, ...]`.
  - `matrix`: `[a, b; c, d]`.
  - `self`: proofs, explanations, "does not exist", yes/no, intervals. There is no `answer`.
- **`answer`** is in mathjs syntax and exact where possible, e.g. `8/(9*pi)` rather than `0.283`.
- **The question must state the format:** "Give $[x_1, x_2]$", "Give your answer as a fraction or decimal", or "as $[\text{min}, \text{max}]$".
- **Indefinite integrals** must fix the constant: "the antiderivative $F$ with $F(0)=0$".
- **`expr` answers must be defined on most of $[0.1, 3]$**, because the checker samples x there. If yours isn't, rephrase the question or use `number`.
- **Unique answers:** an eigenvector is normalized to length 1 with its first nonzero entry positive; eigenvalues are sorted in descending order; singular values are listed in descending order.
- **Every problem has a `<Solution>`** showing the steps.
- **Verify every non-self answer in code** before finishing. Compute it independently, not by copying the official solution: evaluate it with mathjs in node (`node -e "const m=require('mathjs');console.log(m.evaluate('8/(9*pi)'))"`), or use a numerical integral or derivative for calculus answers. The official solution PDFs contain known errors (listed in the calc design doc). When the official answer and your computation disagree, use the computed value and say so in the Solution.

## MDX pitfalls

- **Braces:** `{` and `}` are only safe inside `$...$` / `$$...$$`, inside JSX attribute strings, and inside code. In plain prose, write them as `\{`, or rephrase.
- **Less-than:** write `<` in prose as `&lt;`. Inside `$...$` write `\lt` (`&lt;` breaks KaTeX there).
- **Blank lines:** leave one blank line before and after any JSX block that contains markdown, such as `<Example>`, `<Solution>` or `<Problem>`.
- **Attributes:** JSX attribute values are plain strings or `{numbers}`/`{[arrays]}`. Never put LaTeX in an attribute; put it in the children.
- **No HTML comments.** MDX rejects `<!-- -->`.

## Sources and copyright

- **Lecture text:**
  - Calculus: `C:\Users\Admin\AppData\Local\Temp\calc_txt\` (one `.txt` per PDF, folder name included).
  - Linear Algebra: `C:\Users\Admin\AppData\Local\Temp\la_txt\`.
- **Garbled formulas:** the extracted text drops symbols. Check formulas against the PDFs in `DEV_CONTENTS/VinUni/...` when unsure; the Read tool can open PDFs.
- **Copyright:** explain in your own words. Short definitions and exercise statements are fine; long passages are not. Never copy figures. Never commit `DEV_CONTENTS/`.

## Done means

- `npx vitest run src/lib/lessons` passes for your files. Failures in other people's files that you didn't touch can be ignored, but report them.
- Every lesson opens with no red KaTeX errors. The render test checks this.
- Every non-self answer was computed in code, not copied.
