# src/models/memory_graph.py

from datetime import datetime
import uuid

from sqlalchemy import (
    Column,
    String,
    Integer,
    DateTime,
    Text,
    JSON,
    ForeignKey,
)
from sqlalchemy.orm import relationship

from src.core.database import Base


# ============================================================
# MEMORY NODE
# ============================================================

class MemoryNode(Base):
    __tablename__ = "memory_nodes"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    digital_twin_id = Column(
        String(36),
        ForeignKey("digital_twins.id"),
        nullable=False,
        index=True,
    )

    content = Column(
        Text,
        nullable=False,
    )

    memory_type = Column(
        String(50),
        nullable=False,
        default="general",
    )

    importance = Column(
        Integer,
        nullable=False,
        default=1,
    )

    timestamp = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    context = Column(
        JSON,
        nullable=True,
    )

    connections = Column(
        JSON,
        nullable=True,
    )

    # Relationship with DigitalTwin
    digital_twin = relationship(
        "DigitalTwin",
        back_populates="memories",
    )


# ============================================================
# MEMORY EDGE
# ============================================================

class MemoryEdge(Base):
    __tablename__ = "memory_edges"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    source_node_id = Column(
        String(36),
        ForeignKey("memory_nodes.id"),
        nullable=False,
        index=True,
    )

    target_node_id = Column(
        String(36),
        ForeignKey("memory_nodes.id"),
        nullable=False,
        index=True,
    )

    relationship_type = Column(
        String(50),
        nullable=False,
        default="related",
    )

    weight = Column(
        Integer,
        nullable=False,
        default=1,
    )

    context = Column(
        JSON,
        nullable=True,
    )

    created_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    # Relationships between memory nodes
    source_node = relationship(
        "MemoryNode",
        foreign_keys=[source_node_id],
        backref="outgoing_edges",
    )

    target_node = relationship(
        "MemoryNode",
        foreign_keys=[target_node_id],
        backref="incoming_edges",
    )


# ============================================================
# CONVERSATION SESSION
# ============================================================

class ConversationSession(Base):
    __tablename__ = "conversation_sessions"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    digital_twin_id = Column(
        String(36),
        ForeignKey("digital_twins.id"),
        nullable=False,
        index=True,
    )

    title = Column(
        String(255),
        nullable=True,
    )

    started_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    last_activity = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    message_metadata = Column(
        JSON,
        nullable=True,
    )

    # Relationship with DigitalTwin
    digital_twin = relationship(
        "DigitalTwin",
        back_populates="conversation_sessions",
    )

    messages = relationship(
        "ConversationMessage",
        back_populates="session",
        cascade="all, delete-orphan",
    )


# ============================================================
# CONVERSATION MESSAGE
# ============================================================

class ConversationMessage(Base):
    __tablename__ = "conversation_messages"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    session_id = Column(
        String(36),
        ForeignKey("conversation_sessions.id"),
        nullable=False,
        index=True,
    )

    role = Column(
        String(30),
        nullable=False,
    )

    content = Column(
        Text,
        nullable=False,
    )

    timestamp = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    session_metadata = Column(
        JSON,
        nullable=True,
    )

    # Relationship with ConversationSession
    session = relationship(
        "ConversationSession",
        back_populates="messages",
    )