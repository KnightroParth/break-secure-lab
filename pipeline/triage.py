"""LLM triage for the Break & Secure lab scanner output.

Reads Semgrep, Gitleaks and Trivy JSON results from pipeline/findings/,
dedupes them, and asks Groq to explain each unique finding in plain English,
map it to CWE / OWASP and suggest a fix — plus whether it applies to our
intentionally vulnerable lab app.

Usage:
  python pipeline/triage.py
"""
import json
import os
import pathlib
import re
from typing import Any

import httpx

FINDINGS_DIR = pathlib.Path(__file__).resolve().parent.parent / "pipeline" / "findings"
OUT_DIR = pathlib.Path(__file__).resolve().parent.parent / "pipeline" / "reports"
OUT_DIR.mkdir(parents=True, exist_ok=True)

GROQ_KEY = os.getenv("GROQ_API_KEY") or ""
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"


def load(name: str) -> list[dict[str, Any]]:
    p = FINDINGS_DIR / name
    if not p.exists():
        return []
    try:
        return json.loads(p.read_text(encoding="utf-8")).get("results", [])
    except Exception:
        return []


def semgrep_findings() -> list[dict[str, Any]]:
    rows = []
    for f in load("semgrep.json"):
        rows.append(
            {
                "tool": "semgrep",
                "rule": f.get("check_id", "unknown"),
                "file": f.get("path", ""),
                "line": (f.get("extra", {}) or {}).get("start", {}).get("line", 0),
                "title": (f.get("extra", {}) or {}).get("message", "Semgrep finding"),
                "severity": (f.get("extra", {}) or {}).get("severity", "medium"),
            }
        )
    return rows


def gitleaks_findings() -> list[dict[str, Any]]:
    rows = []
    data = json.loads((FINDINGS_DIR / "gitleaks.json").read_text(encoding="utf-8")) if (
        FINDINGS_DIR / "gitleaks.json"
    ).exists() else []
    for f in data:
        rows.append(
            {
                "tool": "gitleaks",
                "rule": f.get("RuleID", "secret"),
                "file": f.get("File", ""),
                "line": f.get("StartLine", 0),
                "title": f"Secret leaked: {f.get('RuleID', 'unknown')}",
                "severity": "critical",
            }
        )
    return rows


def trivy_findings() -> list[dict[str, Any]]:
    rows = []
    data = json.loads((FINDINGS_DIR / "trivy.json").read_text(encoding="utf-8")) if (
        FINDINGS_DIR / "trivy.json"
    ).exists() else {}
    for result in data.get("Results", []) or []:
        for vuln in result.get("Vulnerabilities", []) or []:
            rows.append(
                {
                    "tool": "trivy",
                    "rule": vuln.get("VulnerabilityID", "dependency-vuln"),
                    "file": result.get("Target", ""),
                    "line": 0,
                    "title": vuln.get("Title", "Dependency vulnerability"),
                    "severity": vuln.get("Severity", "medium"),
                }
            )
    return rows


def dedupe(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: set[tuple[str, str]] = set()
    unique: list[dict[str, Any]] = []
    for r in rows:
        key = (r["tool"], r["rule"], r["file"])
        if key in seen:
            continue
        seen.add(key)
        unique.append(r)
    return unique


def triage_with_llm(findings: list[dict[str, Any]]) -> str:
    if not GROQ_KEY.startswith("gsk_"):
        return "# LLM Triage Report\n\nGroq key not configured — static findings only.\nSee raw JSON in pipeline/findings/.\n"

    system = (
        "You are an AppSec engineer reviewing scanner output for a deliberately "
        "vulnerable lab app called VulnBazaar (a tiny e-commerce API). "
        "For each finding, write: title, plain-English explanation, CWE / OWASP "
        "mapping, severity justification, fix snippet, and whether this is a "
        "PLANTED vulnerability (expected in the lab) or a REAL issue. "
        "Keep each entry under 80 words. Markdown format."
    )
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": json.dumps(findings, indent=2)[:12000]},
        ],
        "temperature": 0.2,
        "max_tokens": 1500,
    }
    try:
        resp = httpx.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {GROQ_KEY}"},
            json=payload,
            timeout=60.0,
        )
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]
    except Exception as exc:
        return f"# LLM Triage Report\n\nLLM call failed: {exc}\n\nRaw findings count: {len(findings)}"


def main() -> None:
    all_findings = dedupe(semgrep_findings() + gitleaks_findings() + trivy_findings())
    report = triage_with_llm(all_findings)
    (OUT_DIR / "triage_report.md").write_text(report, encoding="utf-8")
    summary = {
        "count": len(all_findings),
        "by_tool": {t: sum(1 for f in all_findings if f["tool"] == t) for t in ("semgrep", "gitleaks", "trivy")},
        "report": str(OUT_DIR / "triage_report.md"),
    }
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
