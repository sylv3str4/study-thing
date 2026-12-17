# Study: Brand Guidelines v1.0

> Last updated: 2026-12-17 · Status: Draft
> Written from the shipped app (`src/styles.css`, `index.html`, `src/sims/`). Where this doc and the code disagree, the code is out of date unless the doc says the change is proposed.

## Essence

**A quiet desk with live math on it.** Study is a personal app for Calculus 1 and Linear Algebra. The pages read like a well-set textbook: warm paper, serif text, generous space. The diagrams are the part that feels new: you drag them and the math answers right away.

| Modern means | Modern does not mean |
|---|---|
| Instant feedback, direct manipulation, motion you can interrupt | Gradients, glassmorphism, confetti, streak badges |
| Few colours, each with one job | A colour for every feature |
| Works the same with a finger, a mouse or a keyboard | Hover-only affordances |

**Principles**
1. **The math is the hero.** The interface stays quiet so the formulas and plots stand out.
2. **Touch to understand.** If a concept has a parameter, give it a slider or a draggable point.
3. **Calm feedback.** Right or wrong shows in under 200 ms, without shouting. A miss is information, not a failure.
4. **Every colour means something.** See the colour roles below.

## Name & mark

- **Name:** "Study". The tab title format is `{Lesson} · {Course}` / `{Page} · Study`.
- **Mark:** a drawn **∫** (2.5-unit stroke with ball terminals, on a 32-unit grid) in white on a blue (`--accent`) rounded square (radius 7/32). It is drawn as paths, not set in a font, so it looks the same everywhere and stays readable at 16px.

| File | Use |
|---|---|
| `public/favicon.svg` | Browser tab icon |
| `public/apple-touch-icon.png` | 180×180 home-screen icon, full-bleed square (iOS rounds the corners itself) |
| `src/components/Mark.tsx` | In the topbar before "Study", at 1.25em |
| `docs/brand/mark-mono.svg` | The ∫ alone in `--ink`, for one-colour use |

The four files share the same path data. If you change one, change all four (re-render the PNG from the SVG).
- **Course emblems:** each course card shows a short KaTeX formula as its emblem, not an icon. Keep emblems to one line of real course math.
- **Don't** redraw the ∫ in a sans font, put it on violet, or add a wordmark lockup. The app's only "logo" is the ∫ mark plus the word Study in the topbar.

## Colour

Paper and ink plus four signal hues. The sims use the same four hues (blue, red, violet, green), so a plot's colours match the text around it.

| Token | Hex | Role | Contrast on white / paper |
|---|---|---|---|
| `--paper` | `#fafaf7` | Page background | — |
| `--surface` | `#ffffff` | Cards: problems, examples, plots | — |
| `--ink` | `#1d1d1f` | Body text | 16.8 / 16.1 AAA |
| `--ink-muted` | `#6b6b6b` | Meta, hints, counts | 5.3 / 5.1 AA |
| `--line` | `#e3e3dc` | Dividers, card borders (decorative only) | 1.3, not for controls |
| `--fill` | `#ecebe4` | Badges, progress track | — |
| `--accent` | `#2457c5` | **Action & progress**: links, CTA, progress bar, pressed mode, focus, primary sim object | 6.5 / 6.2 AA; white on it 6.5 |
| `--connect` | `#6b3fa0` (text `#4a2a75`, tint `#f5f0fa`, border `#e4d8f1`) | **Connections** between courses: link icon, panels, the second object in a sim | 7.4 / 11.2 AAA |
| `--correct` | `#1b7f3b` | Correct answers, "solved" | 5.1 / 4.8 AA |
| `--wrong` | `#a33b1b` | Wrong answers, the "error" or residual in sims | 6.6 / 6.3 AA |
| `--tried` | `#7a5a00` (text), `#c98a00` (dot) | Attempted but not solved | text 6.4 AA; dot 2.95, so it always sits beside the word |
| `--warn` | `#8a6d00`, tint `#fff8e6`, border `#e0c46c` | Parse errors, load errors | 4.9 AA |

**Rules**
- Status never relies on colour alone: ✓ or words like "Not quite", and the amber dot plus "tried".
- Blue is the only filled button colour. Everything else is a neutral button.
- Violet only ever means "this links to the other course".

Control borders (inputs, buttons) use `--line-strong` `#86867c` (3.7 on white, 3.5 on paper), meeting the 3:1 WCAG 1.4.11 asks for. Dividers stay `--line`. Supporting tokens not in the table: `--ink-soft` (secondary text), `--ink-faint` (plot labels), `--button`/`--button-hover`, `--grid` (plot grid), `--accent-fill`/`--accent-fill-hover`/`--on-accent` (filled buttons).

All colours live as CSS variables at the top of `src/styles.css`. Sims pass them as `var(--…)` strings; Mafs puts its `color` prop in `style`, so that works. Hand-drawn SVG in a sim must also set colour through `style`, not the `fill`/`stroke` attribute.

### Dark

Follows the system setting until the reader uses the sun/moon toggle in the topbar; the choice is saved in `localStorage` (`study-theme`) and applied before first paint by a script in `index.html`. Tokens are written as `light-dark(light, dark)` pairs. Same roles, lifted for a dark ground. All text tokens pass AA on both `--paper` and `--surface`.

| Token | Dark | On paper `#151513` |
|---|---|---|
| `--paper` / `--surface` | `#151513` / `#1e1e1b` | — |
| `--ink` / `--ink-muted` | `#ebeae4` / `#a09f97` | 15.2 / 6.9 |
| `--line-strong` | `#75746b` | 3.9 |
| `--accent` (text, plots) | `#7aa2f7` | 7.3 |
| `--accent-fill` (CTA, pressed) | `#2f62d4`, white on it 5.5 | — |
| `--connect` / text | `#b48ee6` / `#cbb1f0` on tint `#221c2b` | 6.9 / 8.7 |
| `--correct` / `--wrong` | `#5fc483` / `#f08c6c` | 8.5 / 7.6 |
| `--tried` / `--warn` | `#e2b54e` / `#e3c35c` | 9.5 / 10.7 |

The ∫ mark keeps its light-mode blue square in dark; it reads as a solid tile on either ground.

## Typography

| Use | Font | Notes |
|---|---|---|
| Lesson prose, blurbs, "why" notes, page titles | Source Serif 4 Variable; prose 1.125rem / 1.65 (1.0625rem on phones) | Pairs with KaTeX; h1 is serif 2.25rem / 600 |
| UI, section headings, numbers, controls | Inter Variable, `cv11` on | Lesson h2 1.375rem / 650, h3 1.125rem / 600; numbers use `tabular-nums` |
| Math | KaTeX | Display math scrolls sideways on narrow screens; never shrink it |

- Headings: `letter-spacing: -0.015em`, `line-height: 1.25`, `text-wrap: balance`. Body text uses `text-wrap: pretty`.
- Small text has three roles only, as variables: `--fs-label` 0.8rem (badges, counts, overlines), `--fs-meta` 0.875rem (tallies, hints, numbers), `--fs-ui` 0.95rem (sim controls, readouts).
- Dark mode opens lesson prose slightly (line-height 1.72, +0.006em tracking), since light-on-dark text reads heavier.
- Fallback faces are metric-matched (`size-adjust` etc.), so swapping in the web font moves no lines. Keep that when you add a weight or a face.
- Measure: lesson prose (paragraphs, lists) is capped at 66ch, about 66 characters a line; sims, problems and display math use the full 728px column. Long serif notes are capped at 68ch.

## Shape & space

- Radii: 6px for controls and plots, 8px for cards and callouts, 999px for pills and bars.
- Borders over shadows. Cards are white on paper with a 1px `--line` border. No drop shadows.
- Tap targets are at least 24px (padding, not bigger text). Phone layout is a first-class target, not a fallback.

## Motion & interaction (the "interactive" part)

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | All UI motion |
| Press | `scale(0.97)`, 160ms | Buttons and the CTA |
| Reveal | fade + 2px rise, 150ms (results), 200ms (solutions) | Uses `@starting-style`; a new key replays it on every check |

- **Plots follow the pointer 1:1.** Dragging never eases or lags. Plots never pan, and a swipe that starts on a plot scrolls the page.
- **Readouts update live** as a slider moves, in tabular numbers so they don't jitter.
- **Hover styles only on `(hover: hover) and (pointer: fine)`**, so taps leave no sticky hover.
- **`prefers-reduced-motion`** turns off the press scale and the reveal motion. Content still appears, only without the motion.
- Not allowed: entrance animations on page load, animated counters, celebration effects. A correct answer gets a green ✓ and nothing else.

## Simulation visual language

- Plot frame: white `--surface`, 1px `--line` border, 6px radius, grid lines `#e2e2da`, axes in `--ink` (the light Mafs theme in `styles.css`).
- Colour by role, not by order: blue = the thing you control or the main object · violet = a second or comparison object · red = error, residual or difference · green = the target or true answer.
- Every sim has a caption (what to try) and a readout (what changed).

## Voice & tone

**Personality:** a patient tutor sitting next to you. Plain, exact, a little warm. Never cheerleading.

| Context | Do | Don't |
|---|---|---|
| Correct | "Correct ✓" | "Amazing!! 🎉" |
| Wrong | "Not quite. Try again." | "Wrong!" |
| Parse error | "Couldn't read that. Check it against the format under the answer box." | "Syntax error at char 4" |
| Load error | "Couldn't load this lesson. Check your connection…" | "Error 500" |
| Format hints | "Enter a number, like `0.5` or `1/2`" | Assume the student knows the parser |
| Sim captions | "Drag the point and watch the tangent slope." | "This interactive visualization demonstrates…" |

- Second person, present tense, short sentences.
- Name the concept the student needs, not the failure.
- Math in words is the textbook's wording. Notation goes through KaTeX, never Unicode lookalikes in prose.

## Consistency checklist (for new pages, lessons and sims)

- [ ] Colours come from the roles table; no new hue without a role
- [ ] Status shows an icon or word, not colour alone
- [ ] Serif for reading, Inter for UI, KaTeX for math
- [ ] Hover gated behind `(hover: hover) and (pointer: fine)`; reduced-motion respected
- [ ] Tap targets ≥ 24px; layout checked at phone width
- [ ] Feedback copy follows the voice table

## Not covered yet

- **Lesson images:** the low-rank image sim draws a greyscale photo on canvas; it is shown as-is in dark.
