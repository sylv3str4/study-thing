<!-- impeccable:product-schema 1 -->
# Product

A study web app for university math courses, starting with VinUni's Calculus 1 (MATH1010) and Linear Algebra. Each course follows the real course schedule. Each lesson combines LaTeX-typeset explanation, worked examples, interactive simulations, and practice problems with answer checking. Progress syncs across devices after login.

## Platform
web

## Users
- **Primary:** the builder, a VinUni student taking both courses, studying on their own.
- **Later:** classmates in the same courses. The app must make sense to someone who didn't build it, with no setup knowledge assumed.
- **Situations:**
  - **During the semester, week by week:** read the lesson that matches this week's lecture (lessons carry week labels), then do its problems.
  - **Before midterms and finals:** heavy review using the review lessons and mock exams, to find weak spots and redo problems.
- **Devices:** laptop and phone. Phone sessions are short and on the go, but they still include reading math and using the simulations.

## Product Purpose
Learn the actual course material, not a generic textbook version of it. The app makes ideas visible through simulations, checks your work right away, and shows how the two courses connect.

## Positioning
- **Built from the real course material.** Lessons follow the course schedule and paraphrase the course slides, homework and past exams. The source PDFs are never redistributed.
- **Corrected answers.** Every answer is recomputed in code. Where the official materials contain an error, the lesson uses the correct value and says so.
- **Connections between courses.** Calculus ideas are linked to where they return in Linear Algebra, on both sides, with a page listing every link.

## Capabilities
- Courses → units → lessons, with week labels.
- Lessons in MDX: LaTeX (KaTeX), worked examples, `<Connection>` callouts.
- Problem types: number, expression (checked for equivalence), vector, matrix, and self-checked proofs with revealable solutions.
- English–Vietnamese dictionary of the terms the lessons use, searchable in either language, each linked to its lesson.
- 21+ interactive simulations (calculus and linear algebra), driven by sliders and draggable points, with keyboard support.
- Optional login (Supabase magic link). Lessons can be read without logging in; progress (problems attempted or correct, lessons done) is saved only when logged in.

## Terminology
- **Lesson:** one MDX page.
- **Unit:** a group of lessons.
- **Connection:** a link between lessons in different courses.
- **Review / mock exam:** lessons modelled on past exams.
- **Sim:** a simulation.

## Constraints
- **Course PDFs** live in a gitignored folder and are never committed or served. Lessons paraphrase them, never copy them.
- **Answers are visible in the client bundle.** That's acceptable for personal use; revisit it if classmates' progress ever matters for anything beyond self-study.
- **Supabase free tier,** static hosting (Vercel).
- **Must stay usable on a slow phone connection.** Lessons load one at a time.

## Strategic Principles
1. **Correctness over coverage.** A wrong answer or a broken formula costs more than a missing lesson.
2. **Understanding through interaction.** A simulation earns its place when manipulating it explains the idea faster than reading does.
3. **Faithful to the course.** The course's order, notation and scope win over what a textbook would do.
4. **Works for a classmate cold.** No hidden setup, and labels and errors in plain language.
5. **Calm, fast tool.** It's used daily for long reading sessions, so nothing should get between the reader and the math.

## Accessibility & Inclusion
- Simulations work from the keyboard (arrow keys move points and sliders).
- Respect reduced-motion settings.
- Readouts must not flood screen readers.
