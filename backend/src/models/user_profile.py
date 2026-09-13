# backend/src/models/user_profile.py
"""
نموذج الملف الشخصي للمستخدم
"""

from datetime import datetime
from typing import Dict, List

class UserProfile:
    """نموذج الملف الشخصي للمستخدم"""
    
    def __init__(self, user_id: str):
        self.user_id = user_id
        self.name = ""
        self.age = 0
        self.language = "ar"
        self.values = []
        self.goals = []
        self.fears = []
        self.personality = {}
        self.created_at = datetime.now()
        self.updated_at = datetime.now()
    
    def to_dict(self) -> Dict:
        return {
            'user_id': self.user_id,
            'name': self.name,
            'age': self.age,
            'language': self.language,
            'values': self.values,
            'goals': self.goals,
            'fears': self.fears,
            'personality': self.personality,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    def get_summary(self) -> str:
        parts = []
        if self.values:
            parts.append(f"يقدر: {', '.join(self.values[:3])}")
        if self.goals:
            parts.append(f"يسعى لـ: {', '.join(self.goals[:2])}")
        return ". ".join(parts) if parts else "ملف شخصي متكامل"