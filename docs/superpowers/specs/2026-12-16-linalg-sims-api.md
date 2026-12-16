# Linear algebra simulations: API and build rules

This doc covers the 12 sims that come after `MatrixTransform`. Each sim's props are fixed here so that lessons can be written against them. The "Used in" lessons come from `2026-12-16-linalg-course-design.md`.

## Rules for every sim

- **Files.** Each sim gets `src/sims/linalg/<Name>.tsx` and a smoke test `src/sims/linalg/<Name>.test.tsx`. If it has non-trivial math, put that in `src/sims/linalg/<name>.math.ts` with `<name>.math.test.ts`. Write the math tests first and watch them fail.
- **Shared files are read-only.** Don't edit `src/sims/linalg/math.ts`, `src/sims/Slider.tsx`, `src/components/*` or `src/components/mdxComponents.ts`. Import from them instead. Registering a sim in `mdxComponents.ts` is done by the coordinator.
- **Reuse.** Use `SimFrame`, `Slider`, `fmt` and `SimError` from `src/sims/Slider.tsx`. Use `apply`, `det`, `mul`, `transpose`, `realEigen`, `svd2`, `canonical` and `norm` from `src/sims/linalg/math.ts`, and `Tex` from `src/components/Tex.tsx`. For anything bigger than 2×2 there's mathjs (`import { math } from '../../lib/checkAnswer'`), which provides `lusolve`, `inv`, `qr`, `eigs` (symmetric) and `multiply`. mathjs has no SVD: use `eigs` of AᵀA, or power iteration.
- **Rendering.** Use Mafs: `Mafs`, `Coordinates.Cartesian`, `Plot.OfX`, `Plot.Parametric`, `Polygon`, `Line.Segment`, `Line.ThroughPoints`, `Vector`, `Point`, `Text`, `useMovablePoint`, `Circle`, `Ellipse`. Hooks can't be called a variable number of times, so the number of draggable points is fixed by the initial props. Use a plain `<canvas>` or SVG only where Mafs doesn't fit (images, bar charts).
- **Readouts.** Put numbers in `SimFrame`'s `readout`, which is `aria-live`. Every slider uses the labelled `Slider`, and every button has visible text. Colors: blue `#2457c5`, red `#a33b1b`, green `#1b7f3b`, purple `#6b3fa0`, grey `#999`.
- **Bad props never crash.** A bad or degenerate prop, such as a singular matrix, an empty point list or a mismatched size, renders a readable message. Only `SimError` is for props that can't be parsed at all.
- **Smoke tests.** Each smoke test renders the sim with default props and with at least one degenerate case, then asserts on readout text. `src/test-setup.ts` already polyfills ResizeObserver. Use `fireEvent.change` on sliders found with `getByLabelText`.
- **Before you finish.** `npx tsc -p .` must be clean and `npx vitest run src/sims/linalg` must pass. Don't commit: the coordinator commits.

## Props

1. **`VectorPlayground`** `{ x?: number[] = [2,1]; y?: number[] = [1,2]; show?: ('sum'|'scale'|'dot'|'angle'|'projection'|'cs')[] = ['sum','dot','angle'] }`
   - x and y are draggable.
   - `sum`: draws x+y as a parallelogram.
   - `scale`: an α slider from −2 to 2 draws αx.
   - `dot`: readout of xᵀy, ‖x‖₂ and ‖y‖₂.
   - `angle`: readout of θ in degrees.
   - `projection`: projects x onto span(y) as ((xᵀy)/(yᵀy))y, and draws the residual segment perpendicular to y.
   - `cs`: a gauge bar of |xᵀy| against ‖x‖‖y‖, with "equal (parallel)" when they're within 1%.
   - If y = 0, the projection and angle readouts say "undefined (y = 0)".
   - Used in: 02, 05, 13.
2. **`NormBall`** `{ mode?: 'vector'|'matrix' = 'vector'; matrix?: number[][] = [[1,2],[0,2]] }`
   - `vector`: a p slider from 1 to 10 plus an "∞" toggle. Draws the unit p-ball. A draggable point gives readouts of ‖x‖₁, ‖x‖₂, ‖x‖∞ and ‖x‖ₚ.
   - `matrix`: buttons for p ∈ {1, 2, ∞}. Draws the unit p-ball and its image under A. Marks the unit vector that is stretched most (found by sampling 720 boundary points). The readout shows the sampled max stretch next to the closed form: the max abs column sum for p=1, σ₁ for p=2 and the max abs row sum for p=∞. These must agree to about 1e-3.
   - Used in: 04, 09.
3. **`HyperplaneGradient`** `{ mode?: 'halfspace'|'gradient'|'descent' = 'halfspace'; a?: number[] = [1,2]; b?: number = 2; H?: number[][] = [[2,0],[0,6]]; c?: number[] = [0,0] }`
   - `halfspace`: a is draggable and drawn as the normal. A b slider runs from −5 to 5. Draws the line aᵀx=b and shades aᵀx ≤ b.
   - `gradient`: contours (6 ellipses or level curves) of f(x)=½xᵀHx+cᵀx. At a draggable x₀ it draws ∇f = Hx₀ + c, perpendicular to the contour through x₀. The readout gives f(x₀) and ∇f.
   - `descent`: from a draggable start, draws 30 gradient-descent steps x ← x − α∇f. An α slider runs from 0.01 to 0.5. The readout says "converges" or "diverges", plus the step count to ‖∇f‖ < 1e-3. For H = diag(2, 6), divergence happens at α > 1/3.
   - Used in: 03.
4. **`SpanBasis`** `{ v1?: number[] = [2,1]; v2?: number[] = [1,2]; mode?: 'span'|'coords' = 'span' }`
   - v1 and v2 are draggable.
   - `span`: shades the plane, or draws the line when |det| < 0.05·‖v1‖‖v2‖. Shows a badge reading "independent" or "dependent".
   - `coords`: draws the skewed grid {c1·v1 + c2·v2 : integer c}. A draggable point p shows its coordinates [c1, c2], solved by Cramer's rule, or "not a basis".
   - Used in: 02, 05, 08.
5. **`GramSchmidt`** `{ a1?: number[] = [3,4]; a2?: number[] = [1,0] }`
   - a1 and a2 are draggable.
   - A step slider from 0 to 4 shows the stages: 0 a₁, a₂ · 1 q₁ = a₁/‖a₁‖ · 2 the projection (a₂ᵀq₁)q₁ · 3 q̃₂ = a₂ − projection · 4 q₂ = q̃₂/‖q̃₂‖.
   - The readout shows Q and R live as LaTeX matrices.
   - If a₂ ∥ a₁, step 3 says "q̃₂ = 0: a₂ is dependent, skipped".
   - Defaults give q₁=[0.6,0.8], q₂=[0.8,−0.6] and R=[5,0.6;0,0.8].
   - Used in: 05, 07.
6. **`LinearSystem2D`** `{ A?: number[][] = [[2,1],[1,3]]; y?: number[] = [5,10]; mode?: 'rows'|'columns' = 'rows' }`
   - `rows`: each row of A is a draggable normal vector, and sliders set y₁ and y₂. Draws both lines aᵢᵀx = yᵢ. The readout says "unique solution x = […]", "no solution (parallel)" or "infinitely many (same line)".
   - `columns`: columns a₁ and a₂ and the target y are draggable. Sliders x₁ and x₂ run from −4 to 4. Draws x₁a₁ + x₂a₂ tip-to-tail against y. The readout gives the residual ‖Ax−y‖ and the exact solution, if there is one.
   - Defaults give x = [1, 3].
   - Used in: 11.
7. **`LeastSquaresFit`** `{ points?: number[][] = 8 default points; degree?: number = 1; controls?: ('degree'|'ridge'|'split')[] = ['degree'] }`
   - Points are draggable. Fits a polynomial of the chosen degree, from 0 to 6, by least squares (normal equations via mathjs `lusolve`).
   - Draws the fitted curve and the vertical residual segments.
   - `ridge`: a λ slider (log scale, 1e-4 to 1e2, plus 0) adds λ‖θ‖² on the non-constant coefficients.
   - `split`: alternate points are marked as test (hollow) and fitting uses only the train points. Bars show train RMS against test RMS, which demonstrates overfitting.
   - The readout gives θ, rounded, and the RMS.
   - A degree ≥ the number of train points gives a "underdetermined: need more points than coefficients" message.
   - Used in: 12, 13, 16.
8. **`LSClassifier`** `{ points?: number[][] }`
   - Each point is `[x, y, label]` with label ±1. The default is 10 points, two separable-ish clusters. Points are draggable.
   - Fits θ by least squares on the features [1, x, y] against the labels, then draws the boundary θᵀ[1,x,y] = α.
   - A threshold slider α runs from −1 to 1. The readout shows a live confusion matrix (TP, FN, FP, TN) and the error rate.
   - A small SVG beside the plot draws the ROC curve over α, with the current α marked.
   - Used in: 15.
9. **`TradeoffCurve`** `{ p?: number[] = [2,4]; q?: number[] = [0,0] }`
   - Minimizes J₁ + λJ₂, where J₁ = ‖x−p‖² and J₂ = ‖x−q‖². Then x̂(λ) = (p + λq)/(1 + λ).
   - A λ slider runs on a log scale from 1e-2 to 1e2. The left plot shows the path of x̂(λ) in the plane with p and q marked. The right plot shows the curve (J₁, J₂) over λ with the current point marked.
   - At λ=1 the defaults give x̂ = [1, 2], which matches lesson 16.
   - Used in: 16.
10. **`ConstrainedLS`** `{ c?: number[] = [1,1]; d?: number = 2; b?: number[] = [1,3] }`
    - Minimizes ‖x − b‖² subject to cᵀx = d. b is draggable and a d slider runs from −5 to 5.
    - Draws the constraint line, the solution x̂ (the projection of b onto the line) and the vector 2(x̂ − b), which is parallel to c.
    - The readout gives x̂ and the multiplier z, defined by 2(x̂ − b) + zc = 0.
    - The defaults give x̂ = [0, 2] and z = 2.
    - Used in: 17, 18.
11. **`PCACloud`** `{ points?: number[][]; outlier?: boolean = false }`
    - The default is 40 points generated deterministically from a correlated Gaussian with a seeded PRNG.
    - A direction slider sets angle θ for the unit vector u. The readout gives the variance of the projections uᵀ(xᵢ − x̄), plus λ₁, λ₂ and the explained ratio λ₁/(λ₁+λ₂).
    - Draws the mean, the 2σ covariance ellipse, the line through the mean along u, and the residual segments to it. The variance is largest at u = PC1.
    - An "outlier" toggle adds one draggable far point and updates everything, which shows that PCA is sensitive to outliers.
    - Used in: 20, 24 (25 in the lessons table).
12. **`LowRankImage`** `{ size?: number = 64 }`
    - Draws the original and the rank-k reconstruction side by side on canvases. The original is a generated grayscale test image built from shapes and gradients.
    - A k slider runs from 1 to size. A plot of η_k = Σᵢ≤ₖσᵢ² / Σσᵢ² marks the current k, and the readout gives η_k and the storage k(2n+1) against n².
    - A "Load your own image" file input downsamples to size×size grayscale. The image stays in the browser.
    - The SVD is computed once, from mathjs `eigs` of AᵀA: V and σ = √λ, sorted descending, then uᵢ = Avᵢ/σᵢ.
    - Used in: 24, 26.
13. **`Dynamics`** `{ preset?: 'sink'|'saddle'|'spiral'|'center'|'leslie'|'pagerank'; A?: number[][]; mode?: 'discrete'|'continuous' = 'discrete' }`
    - **2×2 A.** x₀ is draggable and a steps slider runs from 1 to 50. Draws the trajectory of x_{t+1} = Ax_t (discrete) or ẋ = Ax (continuous, RK4 with dt 0.05). Draws the eigenvector lines when they're real. The readout gives the eigenvalues, including complex ones as a ± bi, the spectral radius or max real part, and "stable" or "unstable".
    - **n×n A with n > 2,** for example PageRank on 4 pages: shows a bar chart of the normalized x_t, with a steps slider and a "converged to the dominant eigenvector" note.
    - **Presets:**
      - sink: [[0.5,0.2],[0.1,0.6]]
      - saddle: [[1.2,0],[0,0.5]]
      - spiral: [[0.8,-0.5],[0.5,0.8]]
      - center: rotation by 0.3 rad
      - leslie: [[0,4],[0.5,0]], growth √2
      - pagerank: the 4-page link matrix `[[0,0,1,1/2],[1/3,0,0,0],[1/3,1/2,0,1/2],[1/3,1/2,0,0]]` (each column sums to 1), whose dominant eigenvector is x = [12,4,9,6]/31.
    - Used in: 21, 22, 27.
