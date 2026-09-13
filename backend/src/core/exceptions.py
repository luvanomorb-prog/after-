# src/core/exceptions.py
class AgentError(Exception):
    """Base exception for agent errors."""
    pass

class ValidationError(AgentError):
    """Exception for validation errors."""
    pass