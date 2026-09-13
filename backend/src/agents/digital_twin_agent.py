# backend/src/agents/digital_twin_agent.py
"""
وكيل النسخة الرقمية - إدارة بناء النسخة والتحقق من اكتمالها
"""

from typing import Dict, Any, List, Optional
import logging
import sys
import os

# ✅ إضافة المسار الصحيح
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from digital_twin.twin_builder import TwinBuilder
from digital_twin.twin_validator import TwinValidator
from models.digital_twin import DigitalTwin, TwinStatus
from agents.base_agent import BaseAgent

logger = logging.getLogger(__name__)

class DigitalTwinAgent(BaseAgent):
    """وكيل النسخة الرقمية - يدير بناء النسخة والتحقق منها"""
    
    def __init__(self, db=None, data_path: str = "./data"):
        super().__init__(db, data_path)
        self.twin_builder = TwinBuilder()
        self.twin_validator = TwinValidator()
        self.current_twin = None
    
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة طلبات النسخة الرقمية"""
        action = input_data.get("action")
        
        if action == "build_twin":
            return await self.build_twin(input_data)
        elif action == "check_twin_status":
            return await self.check_twin_status(input_data)
        elif action == "get_twin_summary":
            return await self.get_twin_summary(input_data)
        elif action == "update_twin":
            return await self.update_twin(input_data)
        elif action == "get_required_questions":
            return await self.get_required_questions(input_data)
        else:
            return {"error": f"Unknown action: {action}"}
    
    def build_twin_from_answers(self, user_id: str, answers: List[Dict]) -> Dict[str, Any]:
        """بناء النسخة الرقمية من الإجابات (متزامن)"""
        try:
            if not user_id:
                return {"error": "Missing user_id"}
            
            if not answers:
                return {"error": "No answers provided"}
            
            twin = self.twin_builder.build_from_answers(user_id, answers)
            self.current_twin = twin
            
            validation = self.twin_validator.is_complete(twin)
            
            self._save_twin(twin)
            
            return {
                "success": True,
                "twin": twin.to_dict(),
                "completeness": twin.completeness_score,
                "can_proceed": validation['can_proceed'],
                "validation": validation,
                "message": "✅ تم بناء النسخة الرقمية بنجاح" if validation['can_proceed'] else "⚠️ النسخة الرقمية غير مكتملة"
            }
        except Exception as e:
            logger.error(f"❌ Error building twin: {e}")
            return {"error": str(e)}
    
    async def build_twin(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """بناء النسخة الرقمية من الإجابات (غير متزامن)"""
        user_id = data.get("user_id")
        answers = data.get("answers", [])
        
        return self.build_twin_from_answers(user_id, answers)
    
    async def check_twin_status(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """التحقق من حالة النسخة الرقمية مع رسائل واضحة"""
        user_id = data.get("user_id")
        
        if not user_id:
            return {"error": "Missing user_id"}
        
        twin = self._load_twin(user_id)
        
        if not twin:
            return {
                "success": True,
                "exists": False,
                "status": "incomplete",
                "completeness_score": 0,
                "can_proceed_to_future": False,
                "message": "❌ لا توجد نسخة رقمية. يرجى إكمال التسجيل أولاً.",
                "redirect": "/onboarding"
            }
        
        validation = self.twin_validator.is_complete(twin)
        
        if validation['can_proceed']:
            return {
                "success": True,
                "exists": True,
                "status": twin.status.value,
                "completeness_score": twin.completeness_score,
                "validation": validation,
                "can_proceed_to_future": True,
                "message": f"✅ نسختك الرقمية مكتملة بنسبة {twin.completeness_score:.0%}! يمكنك الآن دخول المستقبل."
            }
        else:
            return {
                "success": True,
                "exists": True,
                "status": twin.status.value,
                "completeness_score": twin.completeness_score,
                "validation": validation,
                "can_proceed_to_future": False,
                "message": f"⚠️ نسختك الرقمية مكتملة بنسبة {twin.completeness_score:.0%}. أكمل {100 - int(twin.completeness_score * 100)}% المتبقية.",
                "required_questions": validation.get('missing_fields', []),
                "redirect": "/onboarding"
            }
    
    async def get_twin_summary(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """الحصول على ملخص النسخة الرقمية"""
        user_id = data.get("user_id")
        
        if not user_id:
            return {"error": "Missing user_id"}
        
        twin = self._load_twin(user_id)
        if not twin:
            return {"error": "Digital twin not found"}
        
        return {
            "success": True,
            "summary": twin.twin_summary,
            "completeness": twin.completeness_score,
            "status": twin.status.value
        }
    
    async def update_twin(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """تحديث النسخة الرقمية بمعلومة جديدة"""
        user_id = data.get("user_id")
        question_id = data.get("question_id")
        answer = data.get("answer")
        
        if not user_id or not question_id or not answer:
            return {"error": "Missing required fields"}
        
        twin = self._load_twin(user_id)
        if not twin:
            return {"error": "Digital twin not found"}
        
        self.twin_builder._process_answer(twin, question_id, answer)
        
        twin.calculate_completeness()
        twin.generate_summary()
        
        self._save_twin(twin)
        
        validation = self.twin_validator.is_complete(twin)
        
        return {
            "success": True,
            "twin": twin.to_dict(),
            "validation": validation,
            "completeness_score": twin.completeness_score
        }
    
    async def get_required_questions(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """الحصول على الأسئلة المطلوبة لإكمال النسخة"""
        user_id = data.get("user_id")
        
        if not user_id:
            return {"error": "Missing user_id"}
        
        twin = self._load_twin(user_id)
        if not twin:
            return {"error": "Digital twin not found"}
        
        required = self.twin_validator.get_required_questions(twin)
        
        return {
            "success": True,
            "required_questions": required,
            "count": len(required)
        }
    
    def _save_twin(self, twin: DigitalTwin):
        """حفظ النسخة الرقمية"""
        # التأكد من وجود المجلد
        os.makedirs(f"{self.data_path}/twins", exist_ok=True)
        filepath = f"{self.data_path}/twins/{twin.user_id}.json"
        self._save_json(filepath, twin.to_dict())
        logger.info(f"✅ Twin saved: {twin.user_id}")
    
    def _load_twin(self, user_id: str) -> Optional[DigitalTwin]:
        """تحميل النسخة الرقمية"""
        filepath = f"{self.data_path}/twins/{user_id}.json"
        data = self._load_json(filepath)
        if data:
            try:
                return DigitalTwin.from_dict(data)
            except Exception as e:
                logger.error(f"❌ Error loading twin: {e}")
                return None
        return None