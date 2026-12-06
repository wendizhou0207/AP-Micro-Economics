#!/usr/bin/env python3
"""Compile knowledge_base/ and data/{generated,mcq,frq}/ into assets/exam_bundle.js.

Produces a zero-CORS JS bundle suitable for both file:// and GitHub Pages.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
KB_DIR = ROOT / "knowledge_base"
DATA_DIR = ROOT / "data"
OUT_FILE = ROOT / "assets" / "exam_bundle.js"

AP_MICRO_OVERVIEW = {
    "totalMinutes": 130,
    "mcqQuestions": 60,
    "mcqMinutes": 70,
    "mcqWeight": 66.67,
    "frqQuestions": 3,
    "frqMinutes": 60,
    "frqReadingMinutes": 10,
    "frqWeight": 33.33,
    "breakMinutes": 10,
}

# Composite out of 90 (60 MCQ * 1.0 + 30 FRQ raw scaled to 30, i.e. 2/3 MCQ + 1/3 FRQ)
AP_MICRO_CUTOFFS = {
    "5": 72,
    "4": 58,
    "3": 44,
    "2": 32,
}

UNIT_CATEGORIES = [
    {"tag": "Unit 1", "name": "Basic Economic Concepts", "short": "U1: Basics", "target": "12–15%"},
    {"tag": "Unit 2", "name": "Supply and Demand", "short": "U2: S&D", "target": "20–25%"},
    {"tag": "Unit 3", "name": "Production, Cost & Perfect Competition", "short": "U3: Costs/PC", "target": "22–25%"},
    {"tag": "Unit 4", "name": "Imperfect Competition", "short": "U4: Imperfect", "target": "15–22%"},
    {"tag": "Unit 5", "name": "Factor Markets", "short": "U5: Factors", "target": "10–13%"},
    {"tag": "Unit 6", "name": "Market Failure & Government", "short": "U6: Failure", "target": "8–13%"},
]


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def normalize_unit_tag(raw: Any) -> str:
    if isinstance(raw, int):
        return f"Unit {raw}"
    s = str(raw or "").strip()
    m = re.search(r"(\d)", s)
    if m:
        return f"Unit {m.group(1)}"
    return "Unit 1"


UNIT_KB_FILES = {
    1: "knowledge_base/unit1_basic_economic_concepts.md",
    2: "knowledge_base/unit2_supply_and_demand.md",
    3: "knowledge_base/unit3_production_cost_perfect_competition.md",
    4: "knowledge_base/unit4_imperfect_competition.md",
    5: "knowledge_base/unit5_factor_markets.md",
    6: "knowledge_base/unit6_market_failure_government.md",
}


def normalize_kb_refs(raw_refs: Any, unit_num: int) -> list[dict[str, str]]:
    out: list[dict[str, str]] = []
    for r in (raw_refs or []):
        if isinstance(r, dict):
            out.append({
                "file": r.get("file") or UNIT_KB_FILES.get(unit_num, "knowledge_base/README.md"),
                "section": r.get("section") or "",
                "concept": r.get("concept") or r.get("section") or f"Unit {unit_num}",
            })
        elif isinstance(r, str) and r.strip():
            m = re.search(r"unit(\d)", r.lower())
            u = int(m.group(1)) if m else unit_num
            out.append({
                "file": UNIT_KB_FILES.get(u, "knowledge_base/README.md"),
                "section": "",
                "concept": r.strip(),
            })
    return out


def normalize_mcq(item: dict[str, Any], idx: int, source: str, year: int | None = None) -> dict[str, Any]:
    choices = item.get("choices") or item.get("options") or {}
    # Ensure A-E keys if list or dict
    if isinstance(choices, list):
        letters = ["A", "B", "C", "D", "E"]
        choices = {letters[i]: v for i, v in enumerate(choices[:5])}

    raw_ans = str(item.get("answer") if item.get("answer") is not None else (item.get("correct_answer") or "")).strip().upper()
    answer = raw_ans[:1] if raw_ans else ""
    unit_tag = normalize_unit_tag(item.get("unitTag") or item.get("unit") or item.get("topic"))
    unit_num = int(re.search(r"\d", unit_tag).group(0)) if re.search(r"\d", unit_tag) else 1

    stem = item.get("stem")
    if not stem:
        stim = (item.get("stimulus") or "").strip()
        q = (item.get("question") or "").strip()
        stem = f"{stim}\n\n{q}".strip() if stim else q

    # Normalize explanations {A..E}
    explanations = dict(item.get("explanations") or {})
    exp_obj = item.get("explanation")
    if not explanations and isinstance(exp_obj, dict):
        dist = exp_obj.get("distractor_analysis") or {}
        for k in choices.keys():
            if k == answer:
                explanations[k] = exp_obj.get("correct_rationale") or exp_obj.get("summary") or ""
            else:
                explanations[k] = dist.get(k, "")
    elif not explanations and isinstance(exp_obj, str) and exp_obj.strip() and answer:
        explanations[answer] = exp_obj.strip()

    kb_refs = normalize_kb_refs(item.get("kbRefs") or item.get("knowledge_base_links") or [], unit_num)
    q_type = item.get("question_type") or item.get("skillTag") or "conceptual"
    if isinstance(q_type, str):
        q_type = q_type.lower().replace(" ", "_")

    return {
        "id": item.get("id") or f"{source}-mcq-{idx}",
        "number": item.get("number") or idx,
        "setId": item.get("setId") or f"set-{unit_num}",
        "stem": stem,
        "stimulus": item.get("stimulus") or "",
        "question": item.get("question") or "",
        "choices": choices,
        "answer": answer,
        "unit": unit_num,
        "unitTag": unit_tag,
        "topic": item.get("topic") or "",
        "skillTag": unit_tag,
        "skillLabel": item.get("skillLabel") or f"{unit_tag} · {item.get('topic') or q_type}",
        "questionType": q_type,
        "difficulty": item.get("difficulty") or "medium",
        "explanations": explanations,
        "stepByStep": exp_obj.get("step_by_step", []) if isinstance(exp_obj, dict) else [],
        "examTip": exp_obj.get("exam_tip", "") if isinstance(exp_obj, dict) else "",
        "zhNote": item.get("zhNote") or "",
        "kbRefs": kb_refs,
        "graphType": item.get("graphType") or infer_graph_type(unit_num, q_type, stem),
        "graphNote": item.get("graphDescription") or item.get("graph_description") or item.get("graphNote") or "",
        "source": source,
        "year": year or item.get("year"),
    }


def normalize_frq(item: dict[str, Any], idx: int, source: str, year: int | None = None) -> dict[str, Any]:
    frq_type = item.get("type") or ("Long FRQ" if idx == 1 else "Short FRQ")
    is_long = "long" in frq_type.lower() or int(item.get("points") or item.get("totalPoints") or (10 if idx == 1 else 5)) >= 8
    raw_unit = item.get("unitTag") or item.get("unit") or (item.get("unitTags") or [None])[0] or (item.get("topics") or ["Unit 3"])[0]
    unit_tag = normalize_unit_tag(raw_unit)
    unit_num = int(re.search(r"\d", unit_tag).group(0)) if re.search(r"\d", unit_tag) else 3
    raw_parts = item.get("parts") or []
    parts = []
    for p_idx, p in enumerate(raw_parts, 1):
        p_label = p.get("part") or p.get("label") or chr(96 + p_idx)
        parts.append({
            "part": str(p_label).lower(),
            "prompt": p.get("prompt") or "",
            "points": p.get("points") if p.get("points") is not None else 1,
            "scoringGuidelines": p.get("scoringGuidelines") or p.get("scoringGuideline") or "",
            "graphRequirements": p.get("graphRequirements") or "",
        })
    points = item.get("points") or item.get("totalPoints") or (sum(p.get("points", 1) for p in parts) if parts else (10 if is_long else 5))

    return {
        "id": item.get("id") or f"{source}-frq-q{idx}",
        "number": item.get("number") or idx,
        "type": "Long FRQ" if is_long else "Short FRQ",
        "title": item.get("title") or f"Question {idx}",
        "suggestedMinutes": item.get("suggestedMinutes") or (25 if is_long else 12.5),
        "points": points,
        "unit": unit_num,
        "unitTag": unit_tag,
        "skillTag": item.get("skillTag") or unit_tag,
        "topics": item.get("topics") or [],
        "questionTypes": item.get("question_types") or item.get("questionTypes") or ["graph_analysis"],
        "promptTitle": item.get("promptTitle") or item.get("title") or f"FRQ {idx}",
        "promptIntro": item.get("promptIntro") or "",
        "promptBody": item.get("promptBody") or "",
        "promptTask": item.get("promptTask") or "Answer all parts below. Clearly label all graphs and show your work.",
        "parts": parts,
        "rubric": item.get("rubric") or item.get("scoringGuidelines") or {},
        "scoringGuidelinesText": item.get("scoringGuidelines") if isinstance(item.get("scoringGuidelines"), str) else "",
        "modelAnswer": item.get("modelAnswer") or item.get("modelEssay") or "",
        "analysis": item.get("analysis") or "",
        "zhNote": item.get("zhNote") or "",
        "kbRefs": normalize_kb_refs(item.get("kbRefs") or item.get("knowledge_base_links") or [], unit_num),
        "commonPitfalls": item.get("common_pitfalls") or [],
        "graphImage": item.get("graphImage") or "",
        "graphDescription": item.get("graphDescription") or "",
        "graphType": item.get("graphType") or infer_graph_type(unit_num, str(item.get("question_types") or ""), str(item.get("title") or "")),
        "source": source,
        "year": year or item.get("year"),
    }


def infer_graph_type(unit_num: int, q_type: str, text: str) -> str:
    t = f"{q_type} {text}".lower()
    if "ppc" in t or "production possibilities" in t:
        return "ppc"
    if "monopsony" in t:
        return "monopsony"
    if "externality" in t or "externalities" in t or "msb" in t or "msc" in t:
        return "externality"
    if "natural monopoly" in t or "monopoly" in t:
        return "monopoly"
    if "monopolistic competition" in t:
        return "monopolistic_comp"
    if "perfect" in t and "comp" in t:
        return "perfect_comp"
    if "factor" in t or "mrp" in t or "mrc" in t:
        return "factor_market"
    if "cost" in t or "atc" in t or "avc" in t or "marginal cost" in t:
        return "cost_curves"
    if "tax" in t or "ceiling" in t or "floor" in t or "surplus" in t or "supply" in t or "demand" in t:
        return "supply_demand"
    if unit_num == 1:
        return "ppc"
    if unit_num == 2:
        return "supply_demand"
    if unit_num == 3:
        return "perfect_comp"
    if unit_num == 4:
        return "monopoly"
    if unit_num == 5:
        return "factor_market"
    return "externality"


def build_knowledge_base() -> dict[str, Any]:
    kb: dict[str, Any] = {"index": {}, "files": {}}
    idx_path = KB_DIR / "kb_index.json"
    if idx_path.exists():
        kb["index"] = load_json(idx_path)
    if KB_DIR.exists():
        for md_file in sorted(KB_DIR.glob("*.md")):
            rel = f"knowledge_base/{md_file.name}"
            kb["files"][rel] = md_file.read_text(encoding="utf-8")
    return kb


def collect_data_files() -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    exams: dict[str, Any] = {}
    all_mcqs: list[dict[str, Any]] = []
    all_frqs: list[dict[str, Any]] = []

    # 1. Generated data (data/generated/)
    gen_dir = DATA_DIR / "generated"
    gen_mcqs: list[dict[str, Any]] = []
    gen_frqs: list[dict[str, Any]] = []
    if gen_dir.exists():
        mcq_file = gen_dir / "mock_mcqs.json"
        if mcq_file.exists():
            raw = load_json(mcq_file)
            items = raw if isinstance(raw, list) else raw.get("mcqs", [])
            for i, item in enumerate(items, 1):
                gen_mcqs.append(normalize_mcq(item, i, source="generated"))
        frq_file = gen_dir / "mock_frqs.json"
        if frq_file.exists():
            raw = load_json(frq_file)
            items = raw if isinstance(raw, list) else raw.get("frqs", [])
            for i, item in enumerate(items, 1):
                gen_frqs.append(normalize_frq(item, i, source="generated"))

    all_mcqs.extend(gen_mcqs)
    all_frqs.extend(gen_frqs)

    if gen_mcqs or gen_frqs:
        # Build Generated Mock Exam 1 (all 30 MCQs + first 3 FRQs) and Mock Exam 2 (Units 1-6 + remaining 3 FRQs)
        exams["gen-mock-1"] = {
            "id": "gen-mock-1",
            "category": "generated",
            "title": "Generated Mock Exam 1 (Full Units 1–6)",
            "subtitle": f"{len(gen_mcqs)} Original MCQs + {min(3, len(gen_frqs))} FRQs · KB-Linked",
            "hasMcq": bool(gen_mcqs),
            "hasFrq": bool(gen_frqs),
            "examOverview": {
                **AP_MICRO_OVERVIEW,
                "mcqQuestions": len(gen_mcqs),
                "frqQuestions": min(3, len(gen_frqs)),
            },
            "cutoffs": AP_MICRO_CUTOFFS,
            "skillCategories": UNIT_CATEGORIES,
            "mcqs": [{**m, "number": i} for i, m in enumerate(gen_mcqs, 1)],
            "frqs": [{**f, "number": i} for i, f in enumerate(gen_frqs[:3], 1)],
        }
        if len(gen_frqs) > 3:
            exams["gen-mock-2"] = {
                "id": "gen-mock-2",
                "category": "generated",
                "title": "Generated FRQ Set 2 (Short FRQ Focus)",
                "subtitle": f"{len(gen_frqs[3:])} Original Short FRQs (Monopsony, Externality, PPC)",
                "hasMcq": False,
                "hasFrq": True,
                "examOverview": {
                    **AP_MICRO_OVERVIEW,
                    "mcqQuestions": 0,
                    "frqQuestions": len(gen_frqs[3:]),
                    "frqMinutes": round(sum(f["suggestedMinutes"] for f in gen_frqs[3:])),
                },
                "cutoffs": AP_MICRO_CUTOFFS,
                "skillCategories": UNIT_CATEGORIES,
                "mcqs": [],
                "frqs": [{**f, "number": i} for i, f in enumerate(gen_frqs[3:], 1)],
            }

    # 2. Past Official MCQs (data/mcq/)
    mcq_dir = DATA_DIR / "mcq"
    if mcq_dir.exists():
        for jf in sorted(mcq_dir.glob("*.json")):
            if jf.name == "index.json":
                continue
            raw = load_json(jf)
            items = raw if isinstance(raw, list) else raw.get("mcqs") or raw.get("questions") or []
            if not items:
                continue
            year_m = re.search(r"(20\d{2})", jf.stem)
            year = int(year_m.group(1)) if year_m else None
            base_title = raw.get("title") if isinstance(raw, dict) else None
            base_title = base_title or jf.stem.replace("_", " ").title()
            normed = []
            for i, item in enumerate(items, 1):
                m = normalize_mcq(item, i, source="past", year=year)
                m["id"] = item.get("id") or f"{jf.stem}-q{i}"
                normed.append(m)
            all_mcqs.extend(normed)

            if len(normed) > 75:
                chunk_size = 60
                for ci in range(0, len(normed), chunk_size):
                    chunk = [{**m, "number": idx} for idx, m in enumerate(normed[ci : ci + chunk_size], 1)]
                    part_num = ci // chunk_size + 1
                    exam_id = f"past-mcq-{jf.stem}-p{part_num}"
                    exams[exam_id] = {
                        "id": exam_id,
                        "category": "past",
                        "year": year,
                        "title": f"{base_title} — Set {part_num}",
                        "subtitle": f"{len(chunk)} Practice MCQs (Questions {ci + 1}–{ci + len(chunk)})",
                        "hasMcq": True,
                        "hasFrq": False,
                        "examOverview": {
                            **AP_MICRO_OVERVIEW,
                            "mcqQuestions": len(chunk),
                            "frqQuestions": 0,
                        },
                        "cutoffs": AP_MICRO_CUTOFFS,
                        "skillCategories": UNIT_CATEGORIES,
                        "mcqs": chunk,
                        "frqs": [],
                    }
            else:
                exam_id = f"past-mcq-{jf.stem}"
                exams[exam_id] = {
                    "id": exam_id,
                    "category": "past",
                    "year": year,
                    "title": base_title,
                    "subtitle": f"{len(normed)} Official / Released MCQs",
                    "hasMcq": True,
                    "hasFrq": False,
                    "examOverview": {
                        **AP_MICRO_OVERVIEW,
                        "mcqQuestions": len(normed),
                        "frqQuestions": 0,
                    },
                    "cutoffs": AP_MICRO_CUTOFFS,
                    "skillCategories": UNIT_CATEGORIES,
                    "mcqs": normed,
                    "frqs": [],
                }

    # 3. Past Official FRQs (data/frq/)
    frq_dir = DATA_DIR / "frq"
    if frq_dir.exists():
        for jf in sorted(frq_dir.glob("frq_*.json"), reverse=True):
            raw = load_json(jf)
            items = raw if isinstance(raw, list) else raw.get("frqs") or raw.get("questions") or []
            if not items:
                continue
            yr_int = raw.get("year") if isinstance(raw, dict) else None
            if not yr_int:
                ym = re.search(r"(20\d{2})", jf.stem)
                yr_int = int(ym.group(1)) if ym else None
            exam_id = (raw.get("id") if isinstance(raw, dict) else None) or f"past-{jf.stem}"
            title = (raw.get("title") if isinstance(raw, dict) else None) or jf.stem.replace("_", " ").upper()
            normed = [normalize_frq(it, i, source="past", year=yr_int) for i, it in enumerate(items, 1)]
            all_frqs.extend(normed)
            exams[exam_id] = {
                "id": exam_id,
                "category": "past",
                "year": yr_int,
                "title": title,
                "subtitle": f"{len(normed)} Official Free-Response Questions (20 pts · 60 min)",
                "hasMcq": False,
                "hasFrq": True,
                "examOverview": {
                    **AP_MICRO_OVERVIEW,
                    "mcqQuestions": 0,
                    "frqQuestions": len(normed),
                },
                "cutoffs": AP_MICRO_CUTOFFS,
                "skillCategories": UNIT_CATEGORIES,
                "mcqs": [],
                "frqs": normed,
            }

    return exams, all_mcqs, all_frqs


def main() -> None:
    kb = build_knowledge_base()
    exams, all_mcqs, all_frqs = collect_data_files()

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    payload = (
        "// Auto-generated by scripts/build_data.py — do not edit manually.\n"
        f"window.AP_MICRO_KB = {json.dumps(kb, ensure_ascii=False)};\n"
        f"window.AP_MICRO_EXAMS = {json.dumps(exams, ensure_ascii=False)};\n"
        f"window.AP_MICRO_BANK = {json.dumps({'mcqs': all_mcqs, 'frqs': all_frqs}, ensure_ascii=False)};\n"
        f"window.AP_MICRO_UNITS = {json.dumps(UNIT_CATEGORIES, ensure_ascii=False)};\n"
    )
    OUT_FILE.write_text(payload, encoding="utf-8")
    print(
        f"Wrote {OUT_FILE.relative_to(ROOT)} ({len(payload):,} bytes): "
        f"{len(exams)} exams, {len(all_mcqs)} MCQs, {len(all_frqs)} FRQs, "
        f"{len(kb['files'])} KB docs."
    )


if __name__ == "__main__":
    main()
