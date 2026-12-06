# AP Microeconomics — Bluebook Practice & Study Suite

A zero-dependency static web application for practicing AP Microeconomics, featuring a College Board Bluebook-inspired exam simulator, bilingual (English + 中文) knowledge-linked analysis, interactive SVG economic graphs, and a full Units 1–6 Knowledge Base.

## Features

- **AP Microeconomics Exam Format**:
  - **Section I (MCQ)**: 60 questions, 70 minutes (66.67% weight), A–E strike-through eliminator, Mark for Review, Question Navigator, and keyboard shortcuts (`A–E`, `←`/`→`, `M`).
  - **Section II (FRQ)**: 3 questions, 60 minutes including 10-minute reading period (33.33% weight) — Q1 Long FRQ (25 min, 10 pts) + Q2 & Q3 Short FRQs (12.5 min each, 5 pts each).
- **Multiple Practice Modes**: Full Exam Simulation (with 10-min intermission), Section I Only, Section II Only, Single FRQ Focus, Untimed Study Mode (with instant Answer Check & KB Graph hints), and **Custom Practice Builder** (filter by Unit 1–6, Question Type, and Past vs. Generated).
- **Knowledge Base & Interactive Graph Lab**: Built-in Units 1–6 study guides, formulas & graphs cheat sheet, and 9 inline SVG diagrams (PPC, Supply & Demand, Cost Curves, Perfect Competition, Monopoly, Monopolistic Competition, Factor Markets, Monopsony, Externalities).
- **4-Tab Results & Analytics**: Estimated AP 1–5 Score with interactive FRQ rubric self-scoring, Unit 1–6 mastery breakdown, Knowledge-Linked MCQ & FRQ review cards, and `.md`/`.json`/AI Tutor Grading Prompt export.

## Usage & Rebuilding Data

Open `index.html` directly in any modern browser (`file://`) or serve via static HTTP:

```bash
python3 -m http.server 8000
```

To recompile `knowledge_base/` and `data/{generated,mcq,frq}/` into `assets/exam_bundle.js`:

```bash
python3 scripts/build_data.py
```
