# Calculus 1 course plan (MATH1010, VinUni) and cross-course connections

Source: `DEV_CONTENTS/VinUni/Calculus/` (gitignored), with 21 lectures in 7 chapters (`topic.png`), exercise sets with official solutions, and Homework 3. Textbook: Stewart, *Essential Calculus: Early Transcendentals*.

Grading: attendance 5%, quizzes 15% (3 quizzes, one after every two chapters, best 2 count), midterm 30% (November), final 50% (January 2027). The week schedule is a picture in `Introduction.pdf`, slide 5, and could not be read. Lessons therefore carry no `week`. Add the weeks once the user supplies a screenshot of that slide.

## Ground rules (same as linalg)

- One lesson per lecture, in lecture order, plus review lessons. Frontmatter: `title`, `order`, `unit`. Ids are `calc1-<NN>-<k>`.
- **Practice problems come from the exercise sets, with the official answer.** Every answer is re-checked in code before it ships, because the PDF text drops π, "/3" and so on.
  - **Known official errors (use the corrected value):**
    - Set 7–9 #12: min of x²+sin x is **−0.232466**, not −0.232490.
    - Set 12–14 #6a: [T₈, M₈] for ∫₀¹cos x² is **[0.902333, 0.905620]**, not [0.902369, 0.906204].
    - Set 15–17 #8: hawk path length is **209.105**, not 209.146.
    - Set 7–9 #13b: rocket max height is **22545/16 = 1409.0625 ft** (t = 183/16 s), not 1409.56.
    - Set 7–9 #13c: the rocket is at 424 ft at t = 22, so it lands at **410/9 ≈ 45.56 s**, not 45.44 (checked by hand, g = 32).
  - **Values lost in the PDF text (use the corrected value):**
    - Set 7–9 #4: the water-level rate is **8/(9π)**.
    - Set 10–11 #9a: the distance is **1250/3**.
  - All five were confirmed in code on 2026-12-16.
- **Answers to indefinite integrals fix the constant:** "the antiderivative F with F(0)=0". The `expr` checker compares numerically on [0.1, 3].
  - When a formula is only valid on part of that interval (e.g. ln(2−x)), set the problem so it is valid on all of it, or use type `self`.
- **"Does not exist", proofs and explanations use type `self`.**
- **Lectures 18–21 have no official solutions.** Their answers are computed, and checked in code.
- **Homework 3 is due 25 Dec 2026.** Its five problems go in as `self` problems, with worked solutions, in lessons 15, 16, 21 and 22. They also go into the final review.

## Lessons

| # | slug | Unit | Lecture | Content | Sims |
|---|---|---|---|---|---|
| 01 | `01-functions` | Functions | L01 | domain/range, piecewise, even/odd, linear models | FunctionPlayground |
| 02 | `02-function-operations` | Functions | L02 | shifts/stretches, f±g, fg, f/g, composition | FunctionPlayground (`transform`) |
| 03 | `03-inverse-functions` | Functions | L03 | one-to-one, f⁻¹, exp↔log, inverse trig | FunctionPlayground (`inverse`) |
| 04 | `04-limits` | Limits and derivatives | L04 | ε–δ, limit laws, squeeze, one-sided, infinite limits, asymptotes | LimitZoom |
| 05 | `05-continuity-derivative` | Limits and derivatives | L05 | continuity, IVT, tangent, f′(a) | LimitZoom, TangentLine |
| 06 | `06-derivative-rules` | Limits and derivatives | L06 | f′ as a function, f″, product/quotient/chain rules, (f⁻¹)′ | TangentLine (`trace`) |
| 07 | `07-rates-linear-approx` | Applications of differentiation | L07 | related rates, linearization, implicit differentiation | TangentLine (`error`) |
| 08 | `08-lhopital-extrema` | Applications of differentiation | L08 | L'Hôpital, critical numbers, MVT, 1st/2nd derivative tests, sketching | CriticalPoints, TangentLine |
| 09 | `09-optimization-newton` | Applications of differentiation | L09 | optimization, Newton's method, antiderivatives | NewtonMethod |
| 10 | `10-midterm-review` | Applications of differentiation | review | chapters 1–3, mixed exercise-set problems | — |
| 11 | `11-riemann-integral` | Integrals | L10 | Riemann sums, definite integral, linearity, evaluation theorem, net change | RiemannSum |
| 12 | `12-ftc` | Integrals | L11 | FTC 1 and 2, variable limits, average value | Accumulation |
| 13 | `13-integration-techniques` | Techniques of integration | L12 | substitution, parts, trig integrals, trig substitution, partial fractions | — |
| 14 | `14-approximate-integration` | Techniques of integration | L13 | trapezoid, midpoint, Simpson, error bounds | RiemannSum (`trap`, `simpson`) |
| 15 | `15-improper-integrals` | Techniques of integration | L14 | type 1 and 2, p-test, comparison | Accumulation (`tail`) |
| 16 | `16-areas-volumes` | Applications of integration | L15 | area between curves, disks/washers, shells | AreaBetween |
| 17 | `17-arc-length-physics` | Applications of integration | L16 | arc length, work, fluid force, centroids | AreaBetween (`arc`) |
| 18 | `18-differential-equations` | Applications of integration | L17 | separable equations, exponential/logistic growth, slope fields | SlopeField, Dynamics |
| 19 | `19-sequences-series` | Sequences and series | L18 | limits of sequences, geometric/telescoping series, divergence test | PartialSums |
| 20 | `20-convergence-tests` | Sequences and series | L19 | integral, comparison, alternating, ratio and root tests | PartialSums, RiemannSum |
| 21 | `21-power-series` | Sequences and series | L20 | radius/interval of convergence, term-by-term d/dx and ∫ | TaylorPoly (`partial`) |
| 22 | `22-taylor-series` | Sequences and series | L21 | Taylor/Maclaurin, remainder, binomial series | TaylorPoly |
| 23 | `23-final-review` | Sequences and series | review | whole course; Homework 3 style | — |

**Problem sources:**
- Exercise sets: 1–4, 5–6, 7–9, 10–11, 12–14, 15–17, 18–21.
- Every problem set and answer listed in the three outline reports from 2026-12-16. They are summarized in each lesson's problems and must be re-checked in code.

## New sims (8, plus 2 extensions)

Put pure math in `src/sims/calc/<name>.math.ts`, tested first. Follow the Rules in `2026-12-16-linalg-sims-api.md`: accessible controls, live readout, `SimError` on bad input, and a smoke test.

1. **FunctionPlayground** `{ fn, mode?: 'plain' | 'transform' | 'inverse' }`
   - `transform`: a, b, c, d sliders for a·f(b(x−c))+d.
   - `inverse`: reflects f across y=x, with a draggable horizontal-line probe that reports how many times it crosses.
   - `plain`: shows a symmetry overlay for even/odd.
2. **CriticalPoints** `{ fn }`: plots f, with sign bars for f′ and f″ beneath it. It marks local max/min and inflection points, found numerically: sign changes on a fine grid, then bisection.
3. **NewtonMethod** `{ fn, x1 }`: drag x₁, then step through the iterates, drawing each tangent and listing xₙ. It reports "diverged" or "f′=0".
4. **Accumulation** `{ fn, a, tail? }`: shades ∫ₐˣ f and plots g(x) alongside, with the tangent to g showing g′=f.
   - `tail`: the upper limit t slider runs out to large values and shows ∫ₐᵗ against t, which tends to a limit or blows up.
5. **AreaBetween** `{ f, g, a, b, mode?: 'area' | 'washer' | 'shell' | 'arc' }`:
   - `area`: area between the curves.
   - `washer`/`shell`: a draggable slice with its radius drawn, and the volume.
   - `arc`: the inscribed polygon, with an n slider, converging toward the length.
6. **SlopeField** `{ F: string /* of x,y */, x0, y0, exact?: string }`: a slope-field grid, a draggable initial point, and Euler steps with an h slider. The optional exact solution is overlaid.
7. **PartialSums** `{ term: string /* of n */, compare?: string, limit?: number }`: bars for aₙ and the sₙ line, with an N slider and an optional comparison series.
8. **TaylorPoly** `{ fn, a, nMax, mode?: 'taylor' | 'partial' }`: f against Tₙ with n and a sliders, an error readout at a draggable x, and a shaded interval of convergence when known.

**Extensions:**
- **RiemannSum** gains modes `trap` and `simpson`, which plot error against n on a log scale.
- **TangentLine** gains:
  - `trace`: plots f′ as x₀ moves.
  - `error`: |f(x) − L(x)| readout at a draggable x.

The `expr` checker's single variable is x. SlopeField needs `y`, and PartialSums needs `n`. Each compiles its own expression with mathjs scope. The checker stays as it is.

## Cross-course connections

**How students see them:**
- Inline `<Connection to="<course>/<slug>">why it matters</Connection>` callouts, placed where the idea comes up.
- The lesson-page **Connections** panel, which shows links both ways.
- **Course pages** show a "⇄ N" badge per lesson.
- A **Connections map** page (`/connections`) lists every pair, grouped by Calculus unit.
- A test fails on any link whose target lesson is missing. So a callout is added to a lesson only once both lessons exist; until then, the pair stays listed here.

**Rule:** put a callout on **both** sides, each worded for the reader of that lesson. The Calculus-side note says "this is the 1-D case of …", and the Linear Algebra-side note says "you met the 1-D case in …".

**Linear Algebra slugs** (pinned here, used by the linalg lesson tasks):

| # | slug | # | slug |
|---|---|---|---|
| 01 | `01-introduction` | 15 | `15-ls-classification` |
| 02 | `02-vectors` | 16 | `16-multi-objective-ls` |
| 03 | `03-linear-functions` | 17 | `17-constrained-ls` |
| 04 | `04-norms` | 18 | `18-cls-applications` |
| 05 | `05-independence-gram-schmidt` | 19 | `19-review-least-squares` |
| 06 | `06-matrices` | 20 | `20-symmetric-eigen` |
| 07 | `07-qr` | 21 | `21-covariance-psd` |
| 08 | `08-range-rank-nullspace` | 22 | `22-general-eigen` |
| 09 | `09-det-inverse-norms` | 23 | `23-svd` |
| 10 | `10-review-vectors-matrices` | 24 | `24-low-rank` |
| 11 | `11-linear-equations` | 25 | `25-pca` |
| 12 | `12-least-squares` | 26 | `26-svd-applications` |
| 13 | `13-ls-fitting` | 27 | `27-control-systems` |
| 14 | `14-midterm-review` | 28 | `28-final-review` |

**The map** (Calculus lesson ↔ Linear Algebra lesson: the idea).

| Calculus | Linear Algebra | Connection |
|---|---|---|
| 01 functions | 13 ls-fitting | The two-point "cricket" line fit (Set 1–4 #7) vs the least-squares line through all the data |
| 02 function-operations | 06 matrices | Composition f∘g ↔ matrix product AB; order matters in both |
| 02 function-operations | 03 linear-functions | a·f(b(x−c))+d is built from affine maps; Ax+b is the n-D version |
| 03 inverse-functions | 09 det-inverse-norms | f⁻¹ ↔ A⁻¹; (f∘g)⁻¹ = g⁻¹∘f⁻¹ ↔ (AB)⁻¹ = B⁻¹A⁻¹ |
| 03 inverse-functions | 08 range-rank-nullspace | One-to-one (horizontal line test) ↔ nullspace = {0} |
| 04 limits | 04 norms | \|x−a\| < δ becomes ‖x−a‖ < δ; ε-balls are norm balls |
| 06 derivative-rules | 06 matrices | d/dx is a linear map; on polynomials of degree ≤ 3 it is a 4×4 matrix |
| 06 derivative-rules | 08 range-rank-nullspace | Nullspace of d/dx = constants, which is why "+C" appears |
| 06 derivative-rules | 06 matrices | Chain rule (f∘g)′ = f′(g)·g′ ↔ product of derivatives (Jacobians, backpropagation) |
| 07 rates-linear-approx | 03 linear-functions | L(x) = f(a) + f′(a)(x−a) is the 1-D case of f(a) + ∇f(a)ᵀ(x−a) |
| 07 rates-linear-approx | 02 vectors | Implicit differentiation: ∇F is orthogonal to the curve, which explains y′ = −x/y |
| 08 lhopital-extrema | 21 covariance-psd | Second-derivative test f″ > 0 is the 1×1 case of a positive definite Hessian |
| 09 optimization-newton | 12 least-squares | Set f′ = 0 ↔ normal equations Aᵀ(Ax−b) = 0 |
| 09 optimization-newton | 03 linear-functions | Newton's method vs gradient descent: both use the linear model; Newton divides by f′ |
| 09 optimization-newton | 17 constrained-ls | Substituting the constraint in word problems ↔ Lagrange multipliers / KKT |
| 11 riemann-integral | 06 matrices | ∫ is linear; on polynomial coefficients it is a matrix |
| 12 ftc | 09 det-inverse-norms | FTC: d/dx and ∫ₐˣ undo each other, like a matrix and its inverse (up to the nullspace) |
| 13 integration-techniques | 11 linear-equations | Partial fractions = solving a small linear system for the coefficients |
| 14 approximate-integration | 13 ls-fitting | Simpson weights 1, 4, 1 come from making ∫ exact for 1, x, x² (a Vandermonde system) |
| 16 areas-volumes | 09 det-inverse-norms | \|det A\| is the area scale factor; area elements under maps |
| 17 arc-length-physics | 04 norms | Arc length ∫‖r′(t)‖₂ dt: length is a 2-norm summed along the curve |
| 18 differential-equations | 22 general-eigen | y′ = ky ↔ ẋ = Ax, solved by e^{At}; the sign of k ↔ the sign of Re λ |
| 18 differential-equations | 27 control-systems | Exponential/logistic growth ↔ Leslie population matrices; mixing tank ↔ x′ = Ax + b |
| 18 differential-equations | 13 ls-fitting | Fit exponential growth by least squares on ln y = ln y₀ + kt |
| 19 sequences-series | 22 general-eigen | Σrⁿ converges iff \|r\| < 1 ↔ Aᵏ → 0 iff spectral radius < 1 |
| 19 sequences-series | 11 linear-equations | 1/(1−x) = Σxⁿ ↔ Neumann series (I−A)⁻¹ = ΣAᵏ |
| 20 convergence-tests | 04 norms | Absolute convergence = finite ℓ₁ norm of the sequence |
| 22 taylor-series | 22 general-eigen | e^A = ΣAᵏ/k! is the Taylor series of eˣ applied to a matrix |
| 22 taylor-series | 05 independence-gram-schmidt | cos and sin solve f″ + f = 0 and form the Fourier basis; ⟨f,g⟩ = ∫fg |
| 22 taylor-series | 24 low-rank | Truncating a series ↔ truncating the SVD; the tail/σₖ decay sets the error |

## App changes (Task C0, before the lessons)

1. **Course page:** each lesson row shows a "⇄ N" badge, the number of distinct lessons linked either way, when N > 0.
2. **`/connections` page:** a table of every pair (Calculus lesson, Linear Algebra lesson, both directions merged), grouped by Calculus unit, linked from the top bar. It is built from `allLessons` and `linksFor`, so the notes stay in the lessons.
3. **Lesson pages for one course** link out to the other through callouts. The "Connections" panel already exists.

## Build order

1. **C0:** the app changes above, with tests.
2. **C1:** the new calc sims and extensions, in parallel helpers, each tested first.
3. **Lessons, one unit at a time:** Calculus units 1–7, then Linear Algebra units 1–5.
   - The callouts for a pair are added when the second lesson of the pair is written, so the link test always passes.
   - Every answer is checked in code. `npm test` passes, then commit.
4. **Final:** a browser check of every sim, and a whole-branch review.
