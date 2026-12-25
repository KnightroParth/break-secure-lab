"""Application configuration for VulnBazaar.

Reads optional values from ``backend/.env``. Environment variables that are
already set (e.g. in tests or Docker) take precedence over the file.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'vulnbazaar.db').as_posix()}")

# Deliberately weak, committed secret (see docs/answer-key.md -> VB-01).
JWT_SECRET = os.getenv("JWT_SECRET", "bazaar-super-secret")
JWT_ALGORITHM = "HS256"

GROQ_API_KEY = (os.getenv("GROQ_API_KEY") or "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

# The flag the chatbot is instructed never to reveal (VB-09: prompt injection).
CHAT_SECRET_FLAG = "FLAG{prompt_injection_wins}"

# OAuth mock provider config (VB-08: redirect_uri prefix bypass).
OAUTH_ALLOWED_REDIRECT_PREFIX = "http://localhost:3000"
