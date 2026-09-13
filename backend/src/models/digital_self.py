# backend/src/models/digital_self.py
"""
نموذج الذات الرقمية
"""

from datetime import datetime
from typing import Dict, List, Optional
from sqlalchemy import Column, String, DateTime, Integer, Float, Boolean, Text
from sqlalchemy.dialects.postgresql import UUID as PGUUID, ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from src.core.database import Base
from .enums import SourceType



class DigitalSelf:
    """نموذج الذات الرقمية للمستخدم"""
    
    def __init__(self, user_id: str, profile_data: Dict):
        self.id = None
        self.user_id = user_id
        self.profile_data = profile_data
        self.created_at = datetime.now()
        self.updated_at = datetime.now()
        self.paths = {}
        self.conversations = []
    
    def to_dict(self) -> Dict:
        return {
            'id': self.id,
            'user_id': self.user_id,
            'profile_data': self.profile_data,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'paths': self.paths,
            'conversations': self.conversations
        }