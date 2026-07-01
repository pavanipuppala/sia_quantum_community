from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import traceback

from app.core.config import settings
from app.database.session import engine, AsyncSessionLocal
from app.database.base_class import Base

# ── Import ALL models so SQLAlchemy registers them before create_all ──────────
from app.models.user import User                          # noqa: F401
from app.models.board import DiscussionBoard              # noqa: F401
from app.models.question import Question                  # noqa: F401
from app.models.answer import Answer                      # noqa: F401
from app.models.comment import Comment                    # noqa: F401
from app.models.vote import Vote                          # noqa: F401
from app.models.profile import Profile                    # noqa: F401
from app.models.knowledge_article import KnowledgeArticle # noqa: F401
from app.models.notification import Notification          # noqa: F401
from app.models.resource import Resource                  # noqa: F401
from app.models.bookmark import Bookmark                  # noqa: F401
from app.models.tag import Tag, question_tags             # noqa: F401


# ── Route imports ─────────────────────────────────────────────────────────────
from app.api.endpoints import (
    auth,
    dashboard,
    boards,
    questions,
    answers,
    comments,
    votes,
    profiles,
    knowledge_base,
    notifications,
    resources,
    search,
    admin,
    instructor,
    learn,
    communities,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all DB tables on startup (idempotent — safe to run repeatedly)."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("[OK] Database tables created / verified against Supabase PostgreSQL")
    
    # Run data seeding if empty
    from app.database.seed_data import seed_questions
    async with AsyncSessionLocal() as session:
        try:
            await seed_questions(session)
        except Exception as e:
            print(f"[SEED ERROR] Failed to seed questions: {e}")
            import traceback
            traceback.print_exc()
            
    yield
    # Cleanup: dispose engine on shutdown
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for Quantum Community Educational Platform",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS — must be registered BEFORE any other middleware ─────────────────────
# Pydantic's AnyHttpUrl adds a trailing slash (http://localhost:3000/)
# which would break CORS matching — strip it here.
cors_origins = [str(o).rstrip("/") for o in settings.BACKEND_CORS_ORIGINS]
print(f"CORS origins: {cors_origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# ── Security headers (added after CORS so OPTIONS preflight isn't affected) ───
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    # Skip strict headers for OPTIONS preflight
    if request.method != "OPTIONS":
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
    return response


# ── Global exception handler ──────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc), "traceback": traceback.format_exc()},
    )


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health")
def health_check():
    return {"status": "ok", "version": app.version, "db": "supabase-postgresql"}


# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router,          prefix="/api/v1/auth",          tags=["auth"])
app.include_router(dashboard.router,     prefix="/api/v1/dashboard",     tags=["dashboard"])
app.include_router(boards.router,        prefix="/api/v1/boards",        tags=["boards"])
app.include_router(questions.router,     prefix="/api/v1/questions",     tags=["questions"])
app.include_router(answers.router,       prefix="/api/v1/answers",       tags=["answers"])
app.include_router(comments.router,      prefix="/api/v1/comments",      tags=["comments"])
app.include_router(votes.router,         prefix="/api/v1/votes",         tags=["votes"])
app.include_router(profiles.router,      prefix="/api/v1/profiles",      tags=["profiles"])
app.include_router(knowledge_base.router,prefix="/api/v1/knowledge-base",tags=["knowledge-base"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["notifications"])
app.include_router(resources.router,     prefix="/api/v1/resources",     tags=["resources"])
app.include_router(search.router,        prefix="/api/v1/search",        tags=["search"])
app.include_router(admin.router,         prefix="/api/v1/admin",         tags=["admin"])
app.include_router(instructor.router,    prefix="/api/v1/instructor",    tags=["instructor"])
app.include_router(learn.router,         prefix="/api/v1/learn",         tags=["learn"])
app.include_router(communities.router,   prefix="/api/v1/communities",   tags=["communities"])
