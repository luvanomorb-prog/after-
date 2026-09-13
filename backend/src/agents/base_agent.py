# backend/src/agents/base_agent.py
"""
الوكيل الأساسي - Base Agent
"""
from abc import ABC, abstractmethod

from typing import Dict, List, Optional, Any
from datetime import datetime
import json
import os
import sys
from sqlalchemy.orm import Session
import logging


logger = logging.getLogger(__name__)

class BaseAgent(ABC):
    def __init__(self, db: Session):
        self.db = db
    
    @abstractmethod
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        pass
    
    def log_error(self, error: Exception, context: Dict[str, Any]):
        logger.error(f"Error in {self.__class__.__name__}: {str(error)}")
        logger.error(f"Context: {context}")

# ✅ إضافة المسار للاستيرادات المطلقة
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from core.error_ai import AgentError, DatabaseError
except ImportError:
    # تعريف الأخطاء محلياً إذا لم يتم العثور عليها
    class AgentError(Exception):
        pass
    
    class DatabaseError(Exception):
        pass

class BaseAgent:
    """الوكيل الأساسي لجميع الأوكيلات"""
    
    def __init__(self, db=None, data_path: str = "./data"):
        self.db = db
        self.data_path = data_path
        self._init_data_folders()
    
    def _init_data_folders(self):
        """إنشاء مجلدات البيانات"""
        folders = [
            f"{self.data_path}/profiles",
            f"{self.data_path}/paths",
            f"{self.data_path}/conversations",
            f"{self.data_path}/memory"
        ]
        for folder in folders:
            os.makedirs(folder, exist_ok=True)
    
    def _save_json(self, filepath: str, data: Dict):
        """حفظ بيانات بصيغة JSON"""
        try:
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            raise DatabaseError(f"Failed to save data: {str(e)}")
    
    def _load_json(self, filepath: str) -> Dict:
        """تحميل بيانات من JSON"""
        try:
            if os.path.exists(filepath):
                with open(filepath, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return {}
        except Exception as e:
            raise DatabaseError(f"Failed to load data: {str(e)}")
    
    def _generate_session_id(self, user_id: str) -> str:
        """توليد معرف جلسة فريد"""
        from uuid import uuid4
        return f"session_{user_id}_{uuid4().hex[:8]}"
    
    def log_activity(self, agent_name: str, action: str, data: Dict):
        """تسجيل نشاط الوكيل"""
        log = {
            'agent': agent_name,
            'action': action,
            'data': data,
            'timestamp': datetime.now().isoformat()
        }
        log_dir = f"{self.data_path}/logs"
        os.makedirs(log_dir, exist_ok=True)
        log_file = f"{log_dir}/{agent_name}_{datetime.now().strftime('%Y%m%d')}.json"
        existing = self._load_json(log_file)
        if not isinstance(existing, list):
            existing = []
        existing.append(log)
        self._save_json(log_file, existing)
    
    def validate_input(self, data: Dict, required_fields: List[str]) -> bool:
        """التحقق من صحة المدخلات"""
        for field in required_fields:
            if field not in data or not data[field]:
                raise ValueError(f"Field '{field}' is required")
        return True