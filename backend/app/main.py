"""VulnBazaar API — the intentionally vulnerable shop behind the lab.

Every planted vulnerability is marked with a ``VULN VB-xx`` comment in the
code and documented (with exploits and fixes) in docs/answer-key.md.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, SessionLocal, engine
from .routers import admin, auth, chat, oauth, orders, products, profile, tools
from .seed import seed_if_empty


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_if_empty(db)
    yield


app = FastAPI(
    title="VulnBazaar API",
    version="0.1.0",
    description="Intentionally vulnerable e-commerce API used as the target for the Break & Secure lab.",
    lifespan=lifespan,
)

# Permissive CORS on purpose so the Next.js dev server on another port works.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (auth, products, orders, profile, admin, oauth, tools, chat):
    app.include_router(router.router)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok", "service": "vulnbazaar-api", "version": app.version}
