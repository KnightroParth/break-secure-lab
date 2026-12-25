# Break & Secure Lab - VulnBazaar

A deliberately vulnerable e-commerce app (Next.js + FastAPI) with **eleven planted
vulnerabilities**, an automated scanner pipeline, LLM triage, and a full
answer key with exploits + fixes. Built as a portfolio piece for
**Application Security / Product Security Engineer** roles.

## Structure

```
backend/        FastAPI shop (vulnerable) + pytest proofs
frontend/       Next.js shop UI
pipeline/       Semgrep / Gitleaks / Trivy + Groq LLM triage
docs/answer-key.md   Vuln-by-vuln encyclopedia: what, exploit, fix
.github/workflows/security.yml   CI security scan on every push
```

## Quick start

```bash
# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\activate   # Windows  | source .venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
python -m uvicorn app.main:app --reload

# prove every planted vuln is exploitable
python -m pytest -q

# Frontend (another terminal)
cd frontend
npm install
npm run dev   # http://localhost:3000
```

Demo users (seeded on first boot):
- `alice@vulnbazaar.test` / `alice123` - admin
- `bob@vulnbazaar.test` / `bob123` - customer

## What's inside (VulnBazaar)

| Area | Implanted weakness |
|------|-------------------|
| Auth | Weak JWT secret + no expiry; forged admin tokens |
| Access control | IDOR on orders; role claim trusted from token; mass assignment |
| Injection | SQLi in `/api/search`; stored XSS in reviews |
| Server-side | SSRF in `/api/preview` (reaches internal config) |
| OAuth | `redirect_uri` prefix bypass (userinfo trick) |
| AI | Prompt injection leaks a secret flag from Bazaar Bot |
| Config | Permissive CORS; no login rate limiting |
| Secrets | Committed fake AWS/Stripe/GitHub keys (scanner bait) |

Each is documented in `docs/answer-key.md` with reproduction steps and remediation code.

## CI

Pushes run Semgrep (custom rules in `.semgrep/rules.yaml`), Gitleaks and Trivy.
Unique findings are triaged by an LLM (`pipeline/triage.py`) into CWE/OWASP-mapped
explanations with fix suggestions. Set `GROQ_API_KEY` as a repo secret to enable
the LLM step.

## Status

Phase 1 complete — breakable app + scanner pipeline + report template.  
Next: Phase 2 honeypot lab, Phase 3 LLM red-teaming suite.

⚠️ Deliberately insecure. Run locally only; never expose to the internet.
