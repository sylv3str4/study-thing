# Linear Algebra course plan (Math 2050, VinUni)

Built from `DEV_CONTENTS/VinUni/Linear Algebra/Schedule.png` and every file in that folder. It extends the app design in `2026-12-16-study-app-design.md`.

## Ground rules
- **Lesson order follows the schedule, not the folder names.** The folder labels don't match the schedule. For example, QR is in `Week 5/` but is taught in week 4, and the eigenvalue slides are in `Week 13/` and `Week 14/`. The source column below gives the real file for each lesson.
- **One lesson per scheduled lecture, grouped into the schedule's 5 topics (units), plus review lessons at the exams.** Each lesson shows its schedule week.
- **Lessons are written in our own words** from the slides: definitions, formulas in LaTeX, worked examples, applications. They are not slide copies. Each lesson ends with practice problems and a "Further reading" line pointing to *Linear Algebra without Tears* chapters.
- **Garbled formulas:** some formulas came out garbled when the text was extracted from the PDFs. When writing a lesson, open that PDF page directly and copy its formulas from there.
- **Every practice answer is checked in code** (mathjs) before it's committed. Don't trust hand arithmetic.
- **The PPTX files are images only.** When writing those lessons, export their slide images and read them. These are the Week 3 matrices, Week 8 fitting/classification, and Week 15 Leslie/Hawk-Dove/SVD decks.
- **Keep the course PDFs out of git.** Add `DEV_CONTENTS/` to `.gitignore`, because they're copyrighted course material and the repo may be pushed.

## App changes this course needs (small)
1. **Lesson frontmatter gains `unit` and `week`.** The course page groups lessons by unit and shows a "Week N" badge.
2. **`<Problem type="self">` for proof and derivation questions.** There's no answer box: you reveal the solution, then click "I got it" to mark it correct. About 40% of the homework is proofs, so these can't be auto-checked.
3. **Problem wording must make the answer unique.** Eigenvalues and singular values are listed in descending order. Eigenvectors and singular vectors are unit length with the first nonzero entry positive. Fractions and `sqrt(...)` are allowed in vector and matrix entries.
4. **A content test**: every `<Problem answer>` in every lesson must parse as its declared type. This catches typos in answers.
5. **The linear algebra simulations become the 13 reusable components below**, replacing the 3 generic ones in the app plan.

## Simulations (13, reused across lessons)
| Sim | What you do / see | Used in |
|---|---|---|
| `VectorPlayground` | Drag x, y: see x+y, αx, dot product, angle, norms, the Cauchy–Schwarz gauge, and the projection of p onto a line with its perpendicular residual | 02, 05, 13 |
| `NormBall` | A p slider (1…∞) morphs the unit ball. An ε slider shows uncertainty sets. Mode `matrix` shows the image of the unit ball under A and its max stretch (operator norm) | 04, 09 |
| `HyperplaneGradient` | Drag a, slide b: line aᵀx=b with halfspace shading. Contour plot with a gradient arrow at a draggable x₀. Gradient-descent steps with a step-size slider | 03 |
| `SpanBasis` | Drag v₁, v₂: the span is a plane or a line, with an "independent?" badge. Skewed coordinate grid and the coordinates of a draggable point | 02, 05, 08 |
| `GramSchmidt` | Step through project → subtract → normalize on draggable a₁, a₂. Live Q and R entries | 05, 07 |
| `MatrixTransform` | Drag the columns of A: transformed grid, unit square (signed det), unit circle → ellipse. Toggles: `eigen` axes, `svd` (rotate–stretch–rotate animation), `fundamental` (range and null space lines when singular), Ax drawn as x₁a₁+x₂a₂ | 06, 08, 09, 20, 22, 23 |
| `LinearSystem2D` | Two draggable lines: one point, parallel, or the same line. Column picture: reach y with x₁a₁+x₂a₂ | 11 |
| `LeastSquaresFit` | Drag points: LS line or polynomial with residual segments. Degree slider, ridge λ slider, train/test RMS bars (overfitting) | 12, 13, 16 |
| `LSClassifier` | Drag 2-class points: LS boundary θᵀx+θ₀=0. Threshold slider with a live confusion matrix and the point on the ROC curve | 15 |
| `TradeoffCurve` | λ slider moves the solution along the (J₁, J₂) trade-off curve. Shows the regularization path | 16 |
| `ConstrainedLS` | Drag target b: its projection onto the constraint line, with the gradient parallel to the normal and the multiplier z shown | 17, 18 |
| `PCACloud` | Draggable point cloud: covariance ellipse, a rotatable direction u with a variance bar (max at PC1), the PC line with residuals, an outlier toggle | 20, 24 |
| `LowRankImage` | A k slider rebuilds an image from its top k singular values, with an η_k (explained energy) plot. Default is a generated test image, and you can load your own (stays in the browser) | 23, 25 |
| `Dynamics` | Iterate x_{t+1}=Ax_t, or show the phase portrait of ẋ=Ax. Eigenvector lines. Presets: sink, saddle, spiral, Leslie population, PageRank power iteration, cart | 21, 26 |

The math helpers in `src/sims/linalg/math.ts` cover 2×2 eigen and SVD in closed form and power iteration. Everything else uses mathjs (`qr`, `eigs`, `lusolve`, `inv`).

## Lessons
Source paths are relative to `DEV_CONTENTS/VinUni/Linear Algebra/`. "Ch." means chapters of *Linear Algebra without Tears*.

### Unit 1: Vectors
| # | Wk | Lesson | Source | Key content | Practice (examples) | Ch. |
|---|---|---|---|---|---|---|
| 01 | 1 | Introduction | `Week 1/Introduction LA.pdf` | Why linear algebra (ML, control, finance), its history (Gauss and Ceres), course map. No problems | none | none |
| 02 | 1 | Vectors | `Week 1/Vector.pdf` | Subspace, span, line/affine set, independence, basis, inner product, norm, angle, Cauchy–Schwarz, projection onto a line; bag-of-words | ‖[3,4]‖=5; project [3,1] onto span[1,1]=[2,2]; angle 45° | 1–7 |
| 03 | 2 | Linear functions | `Week 2/Math_2050_linear_function.pdf` | Linear vs affine (a_i=f(e_i)−b), level sets, gradient (∇aᵀx, ∇xᵀx, ∇‖x−p‖), Taylor, gradient descent, hyperplanes/halfspaces; Senate scoring | a=[3,−3]; ∇xᵀx at [1,−2]=[2,−4]; one GD step=[0.5,1] | 8–13 |
| 04 | 2 | Norms and distances | `Week 2/Math_2050_norms.pdf` | ℓ₁/ℓ₂/ℓ∞/ℓ_p, unit balls, sparsity, Hölder, rms/avg/var/std, correlation, uncertainty sets, portfolio return | ‖·‖₁=7, ‖·‖∞=4; var[1,2,3,4]=1.25; ρ=−1 | 2–7 |
| 05 | 3 | Independence and orthogonalization | `Week 3/Math_2050_linear_independence.pdf` | Orthonormal bases, coordinates xᵢ=pᵀuᵢ, Fourier basis (n=4, roots of unity), Gram–Schmidt and modified GS | GS on [3,4],[1,0] → q₁=[0.6,0.8], q₂=[0.8,−0.6]; dim span=1 | 14–16 |

### Unit 2: Matrices
| # | Wk | Lesson | Source | Key content | Practice | Ch. |
|---|---|---|---|---|---|---|
| 06 | 3 | Matrices and linear maps | `Week 3/Math_2050_matrices.pdf` + `Week 3/Matrix-added-slides.pptx` | Two views of Ax and AB, (AB)ᵀ, linear map ⇔ matrix, special matrices (diagonal, triangular, symmetric, orthogonal, dyads), convolution/Toeplitz, incidence matrix | [1,2;3,4][0,1;1,0]=[2,1;4,3]; uvᵀ; (1,2)*(1,1)=[1,3,2] | 17–20 |
| 07 | 4 | QR decomposition | `Week 5/Math_2050_QR.pdf` | GS in matrix form, A=QR, rank-deficient case, solving Rx=Qᵀy by back-substitution | A=[3,0;4,5]: R=[5,4;0,3], Q, x=[1,1] | 27–29 |
| 08 | 4 | Range, rank, nullspace | `Week 4/Math_2050_matrix_properties1.pdf` §1–2 | R(A), rank, N(A), Fundamental Theorem (orthogonal decompositions), kernel-trick teaser | rank[1,2,3;2,4,6]=1; null of [1,2;2,4]=[−2,1] | 21–22 |
| 09 | 5 | Determinant, inverses, norms | `properties1` §3–4 + `Week 4/Math_2050_matrix_properties2.pdf` (norms) | Trace, det (Laplace, area, products), inverses and pseudo-inverse, Frobenius and operator norms (‖·‖₁, ‖·‖∞, ‖·‖₂=σ_max) | det=10; det(2A)=32; inverse; ‖·‖_F=√30; ‖·‖₁=6, ‖·‖∞=7 | 24–26 |
| 10 | 5 | Review: units 1–2 | `Week 5/Math_2050_review.pdf` | Mixed practice weighted to GS/QR, rank/nullspace/FTLA, det and norms; HW1-style proofs as `self` problems (subspace checks, tridiagonal det recursion) | 8–10 mixed | none |

### Unit 3: Linear equations and least-squares
| # | Wk | Lesson | Source | Key content | Practice | Ch. |
|---|---|---|---|---|---|---|
| 11 | 5 | Linear equations | `Week 7/Math_2050 (11).pdf` | Existence (y∈R(A)), solution set x̄+Nz, over/under-determined and square systems; CAT scan, traffic, chemical balancing, interpolation | wine puzzle [0.25,1.75]; k=6; solve → [1,3] | 30 |
| 12 | 6 | Least-squares and regularized LS | `Week 7/Math_2050 (12).pdf` | Normal equations, QR and SVD solutions, pseudo-inverse, min-norm solution, weighted LS, ridge as stacked LS, choosing λ | x̂=[1/3,−1/3]; min-norm [1,1]; ridge=1; weighted 17/5 | 31–32 |
| 13 | 6 | LS fitting | `Week 8/vmls-slides-lect13.pdf` + `Week 8/Least Square & Data Fitting-added slides.pptx` | Basis-function models, line and polynomial fit, projection matrix, validation and overfitting, features, AR models | line fit [−1/6,3/2]; P onto span(1,1); proj=[2,2,2] | 33–35 |
| 14 | 7 | Midterm review | HW1 + lessons 02–13 | Mock midterm (2 h scope = weeks 1–6) in HW1 style: subspaces/bases ~35%, proofs/det/maps ~40%, projections/LS ~25% | 10–12 mixed | none |
| 15 | 8 | LS classification | `Week 8/vmls-slides-lect14.pdf` + `Week 8/Least Square for Classification.pptx` | sign(f̃), confusion matrix and error rates, threshold and ROC, one-vs-others multi-class, MNIST | slope 0.6; error rate 0.15; 10 fits | 36 |
| 16 | 8 | Multi-objective LS | `Week 8/vmls-slides-lect15.pdf` | Weighted sum, stacking, trade-off curve, regularized fitting and inversion, Tikhonov | x=2.5; x=[1,2] | 37 |
| 17 | 9 | Constrained LS | `Week 9/vmls-slides-lect16.pdf` + `Week 9/cls.pdf` + `Week 9/example mass.pdf` | KKT system, invertibility condition, least-norm solution, piecewise-polynomial fit; unit-mass force example | [1,1,1]; [0,2] with z=2; forces [1,−1] | 37 |
| 18 | 9 | Constrained LS applications | `Week 9/vmls-slides-lect17.pdf` | Portfolio optimization (risk/return), linear quadratic control, state estimation | [0.5,0.5]; [0.25,0.75] | none |
| 19 | 9 | Review: least-squares | `Week 10/exam_linear_algebra_vinuni (8).pdf` (a past LS exam) + HW2 Q1–Q10 | Mock exam in its format: 4 questions, each with compute, derive and prove parts. Covers normal equations and Pythagoras, ridge, classification, KKT | 8 mixed | 31–37 |

### Unit 4: Eigenvalues of square matrices
| # | Wk | Lesson | Source | Key content | Practice | Ch. |
|---|---|---|---|---|---|---|
| 20 | 10 | Symmetric matrices and eigenvalues | `Week 13/Math_2050 (22).pdf` | Symmetric and PSD (A=RRᵀ), quadratic forms and Hessians, spectral theorem, Rayleigh quotient | eig[2,1;1,2]=[3,1]; max xᵀAx=4; H=[2,2;2,6] | 45–47 |
| 21 | 10 | Covariance and PSD matrices | `Week 13/Math_2050 (23).pdf` | PSD ⇔ λ≥0, AᵀA⪰0, square root and Cholesky, ellipsoids, Schur complement, covariance and the max-variance direction | C=[5/2,1/2;1/2,1/2]; axes [3,2]; a≥1/2 | 42, 45 |
| 22 | 11 | Eigenvalues: general case | `Week 14/Math_2050 (24).pdf` + eigen/PageRank part of `properties2` | Diagonalization, defective J, Jordan, Aᵏ, Cayley–Hamilton, e^A, companion matrix, stability (discrete and continuous), PageRank | [1,1;0,2]³=[1,7;0,8]; roots [2,1]; ρ=0.9 | 23 |

### Unit 5: Low-rank approximation and PCA
| # | Wk | Lesson | Source | Key content | Practice | Ch. |
|---|---|---|---|---|---|---|
| 23 | 11 | SVD | `Week 11/Math_2050 (18).pdf` | Dyads, SVD and its compact form, rank, range and null space from the SVD, ‖·‖_F and ‖·‖₂, solving Ax=y; Senate | σ=[3,2]; ‖[3,0;4,0]‖₂=5; ‖·‖_F=2 | 26, 38 |
| 24 | 12 | Low-rank approximation | `Week 11/Math_2050 (19).pdf` | Eckart–Young, explained variance η_k, low-dimensional codes, power iteration; image, SP500 | σ=[5√2,2,0]; A₁; error 2; η₂=34/35 | 38–41 |
| 25 | 12 | PCA | `Week 12/Math_2050 (20).pdf` | Centering, PC directions, deflation, projection scores, pitfalls (outliers, nonlinearity, interpretability) | mean [3,4]; PC1 [1,0]; 0.8; (4+2√2)/10 | 42–44 |
| 26 | 13 | Applications of SVD | `Week 12/Math_2050 (21).pdf` + `Week 15/SVD-added Sides.pptx` | Latent semantic analysis and cosine queries, recommender systems, matrix completion, image compression | rank 2; σ₁=√82; completion 4 | 38–41 |
| 27 | 13 | Applications in control systems | `Week 14/Math_2050 (25).pdf` + `Week 15/Leslie-Model-Three-Players-Game.pptx` + `Week 15/Hawk-Dove Game Theory.pptx` | x_{t+1}=Ax+Bu, Leslie population model, supply chain, cart discretization, Hawk-Dove replicator | eig of A_c=[0,−0.1]; x₂=[1,3.2]; growth √2 | 23 |
| 28 | 14 | Final review | `Week 14/PCA lowrank Exercises.pdf` + `Week 14/SVD and Symm matrices exercises.pdf` + HW2 Q11–15 | Mock final in the inferred final weighting: SVD/low-rank ~35%, PCA/covariance ~30%, symmetric/PSD ~20%, eigen/dynamics ~15%. Include the repeated exam-style items (orthogonal columns, SVD of [A;λI], Procrustes) as `self` problems | 12–15 mixed | none |

Problem count is about 4–6 per lesson plus 8–15 per review, about 150 in total.

## Build order
1. App plan tasks 1–5 (unchanged), with app changes 1–4 above folded into tasks 1 and 3.
2. Linear algebra simulations, one unit at a time, built just before that unit's lessons: unit 1 (VectorPlayground, NormBall, HyperplaneGradient, SpanBasis, GramSchmidt), unit 2 (MatrixTransform), unit 3 (LinearSystem2D, LeastSquaresFit, LSClassifier, TradeoffCurve, ConstrainedLS), units 4–5 (PCACloud, LowRankImage, Dynamics).
3. Lessons unit by unit (01–10, 11–19, 20–22, 23–28). Each unit is one task: write the lessons, check the answers in code, run the content test, check every sim on the page.

## Not covered
- 3D views (third Gram–Schmidt step, planes in ℝ³). Lessons say so and show 2D slices.
- Quiz questions on Canvas: they aren't in the files.
- Calculus 1: waiting on its PDFs.
