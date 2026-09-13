# backend/src/core/error_ai.py
"""
AFTER AI - نظام الأخطاء
"""

class AgentError(Exception):
    """خطأ في الوكيل (Agent)"""
    pass

class DatabaseError(AgentError):
    """خطأ في قاعدة البيانات"""
    pass

class ValidationError(AgentError):
    """خطأ في التحقق"""
    pass

class ProfileError(AgentError):
    """خطأ في الملف الشخصي"""
    pass