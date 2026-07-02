from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.core.config import settings

# asyncpg requires the URL scheme postgresql+asyncpg://
# The DATABASE_URL in .env already includes this scheme.
if "sqlite" in settings.DATABASE_URL:
    engine = create_async_engine(
        settings.DATABASE_URL,
        echo=False,
        future=True,
    )
    import difflib
    from sqlalchemy import event

    def similarity_func(a, b):
        if not a or not b: return 0.0
        return difflib.SequenceMatcher(None, str(a).lower(), str(b).lower()).ratio()

    @event.listens_for(engine.sync_engine, "connect")
    def receive_connect(dbapi_connection, connection_record):
        dbapi_connection.create_function("similarity", 2, similarity_func)

else:
    engine = create_async_engine(
        settings.DATABASE_URL,
        echo=False,          # set True temporarily to debug SQL
        future=True,
        pool_size=5,
        max_overflow=10,
        pool_pre_ping=True,  # verify connection is alive before use
    )


AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def get_db():
    """FastAPI dependency — yields an async DB session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
