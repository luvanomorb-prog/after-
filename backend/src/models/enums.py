from enum import Enum


class SourceType(str, Enum):
    USER = "user"
    CONVERSATION = "conversation"
    MEMORY = "memory"
    SYSTEM = "system"
    INFERRED = "inferred"
    IMPORTED = "imported"
    GENERATED = "generated"
    OBSERVED = "observed"
    MANUAL = "manual"


class MemoryType(str, Enum):
    FACT = "fact"
    EXPERIENCE = "experience"
    PREFERENCE = "preference"
    GOAL = "goal"
    VALUE = "value"
    BELIEF = "belief"
    EMOTION = "emotion"
    RELATIONSHIP = "relationship"
    HABIT = "habit"
    EVENT = "event"
    DECISION = "decision"
    GENERAL = "general"


class UncertaintyLevel(str, Enum):
    VERY_LOW = "very_low"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    VERY_HIGH = "very_high"


class AgentType(str, Enum):
    MEMORY = "memory"
    FUTURE_SELF = "future_self"
    PERSONALITY = "personality"
    DECISION = "decision"
    SCENARIO = "scenario"
    REFLECTION = "reflection"
    ORCHESTRATOR = "orchestrator"


class ScenarioStatus(str, Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"
    FAILED = "failed"


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class PersonalityTrait(str, Enum):
    OPENNESS = "openness"
    CONSCIENTIOUSNESS = "conscientiousness"
    EXTRAVERSION = "extraversion"
    AGREEABLENESS = "agreeableness"
    NEUROTICISM = "neuroticism"


class TemporalDirection(str, Enum):
    PAST = "past"
    PRESENT = "present"
    FUTURE = "future"


class SimulationStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"