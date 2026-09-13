from pathlib import Path
from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from src.core.config import settings


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"

DATA_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_PATH = DATA_DIR / "after.db"

DEFAULT_DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"
DATABASE_URL = settings.database_url or DEFAULT_DATABASE_URL


# ============================================================
# SQLAlchemy Base
# ============================================================

class Base(DeclarativeBase):
    pass


# ============================================================
# ENGINE
# ============================================================

engine_options = {"echo": False, "pool_pre_ping": True}
if DATABASE_URL.startswith("sqlite"):
    engine_options["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **engine_options)


# ============================================================
# SESSION
# ============================================================

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)


# ============================================================
# DATABASE DEPENDENCY
# ============================================================

def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ============================================================
# TABLE CREATION
# ============================================================

def create_tables() -> None:
    """
    Import all SQLAlchemy models before calling create_all().
    This guarantees that SQLAlchemy knows about every model.
    """

    # IMPORTANT:
    # These imports register the models with Base.metadata.
    from src.models.digital_twin import DigitalTwin
    from src.models.memory_graph import (
        MemoryNode,
        MemoryEdge,
        ConversationSession,
        ConversationMessage,
    )

    # Add other models here when they exist.
    # Example:
    #
    # from src.models.future_self import FutureSelf

    Base.metadata.create_all(bind=engine)


# ============================================================
# DATABASE RESET
# ============================================================

def drop_tables() -> None:
    Base.metadata.drop_all(bind=engine)


# ============================================================
# DATABASE INFO
# ============================================================

def database_info() -> dict:
    return {
        "database_url": DATABASE_URL,
        "database_path": str(DATABASE_PATH),
        "exists": DATABASE_PATH.exists(),
    }
