# src/models/digital_twin.py

from datetime import datetime
import uuid

from sqlalchemy import (
    Column,
    String,
    Integer,
    DateTime,
    Boolean,
)

from sqlalchemy.orm import relationship

from src.core.database import Base


class DigitalTwin(Base):

    __tablename__ = "digital_twins"

    # ========================================================
    # ID
    # ========================================================

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # ========================================================
    # USER
    # ========================================================

    user_id = Column(
        String(36),
        nullable=False,
        index=True,
    )

    # ========================================================
    # BASIC PROFILE
    # ========================================================

    name = Column(
        String(255),
        nullable=True,
    )

    age = Column(
        Integer,
        nullable=True,
    )

    occupation = Column(
        String(255),
        nullable=True,
    )

    # ========================================================
    # TIMESTAMPS
    # ========================================================

    created_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    updated_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    # ========================================================
    # ONBOARDING
    # ========================================================

    onboarding_complete = Column(
        Boolean,
        nullable=False,
        default=False,
    )

    onboarding_progress = Column(
        Integer,
        nullable=False,
        default=0,
    )

    # ========================================================
    # MEMORY RELATIONSHIP
    # ========================================================

    memories = relationship(
        "MemoryNode",
        back_populates="digital_twin",
        cascade="all, delete-orphan",
    )

    # ========================================================
    # CONVERSATION RELATIONSHIP
    # ========================================================

    conversation_sessions = relationship(
        "ConversationSession",
        back_populates="digital_twin",
        cascade="all, delete-orphan",
    )