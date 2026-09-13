# backend/src/digital_twin/twin_validator.py
"""
التحقق من اكتمال النسخة الرقمية
"""

from typing import Dict, Any, List
import sys
import os

# ✅ إضافة المسار الصحيح
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.digital_twin import DigitalTwin, TwinStatus

class TwinValidator:
    """التحقق من اكتمال النسخة الرقمية"""
    
    def __init__(self):
        self.minimum_requirements = {
            "identity": {
                "name": True,
                "age": True,
                "occupation": True
            },
            "personality": {
                "min_traits": 5
            },
            "values": {
                "min_values": 3
            },
            "goals": {
                "min_goals": 2
            },
            "fears": {
                "min_fears": 1
            },
            "relationships": {
                "min_relationships": 1
            },
            "history": {
                "min_events": 2
            }
        }
    
    def is_complete(self, twin: DigitalTwin) -> Dict[str, Any]:
        """التحقق من اكتمال النسخة الرقمية"""
        
        results = {
            "is_complete": False,
            "score": twin.completeness_score,
            "missing_fields": [],
            "recommendations": [],
            "can_proceed": False
        }
        
        # التحقق من الهوية
        identity = twin.identity
        if not identity.get('name'):
            results['missing_fields'].append('الاسم')
        if not identity.get('age'):
            results['missing_fields'].append('العمر')
        if not identity.get('occupation'):
            results['missing_fields'].append('المهنة')
        
        # التحقق من الشخصية
        personality_values = [v for v in twin.personality.values() if isinstance(v, (int, float))]
        if len(personality_values) < 5:
            results['missing_fields'].append('شخصية غير مكتملة')
        
        # التحقق من القيم
        if len(twin.values) < 3:
            results['missing_fields'].append('قيم غير كافية')
        
        # التحقق من الأهداف
        goals_count = len(twin.goals.get('short_term', [])) + len(twin.goals.get('long_term', []))
        if goals_count < 2:
            results['missing_fields'].append('أهداف غير كافية')
        
        # التحقق من المخاوف
        if len(twin.fears) < 1:
            results['missing_fields'].append('مخاوف غير محددة')
        
        # التحقق من العلاقات
        relationships_count = sum(len(v) for v in twin.relationships.values())
        if relationships_count < 1:
            results['missing_fields'].append('علاقات غير محددة')
        
        # التحقق من التاريخ
        history_count = len(twin.history.get('education', [])) + len(twin.history.get('career', []))
        if history_count < 2:
            results['missing_fields'].append('تاريخ شخصي غير مكتمل')
        
        # تحديد التوصيات
        if results['missing_fields']:
            results['recommendations'] = [
                f"أجب عن أسئلة إضافية لتحديد {field}" for field in results['missing_fields'][:3]
            ]
        
        # تحديد إمكانية التقدم
        results['can_proceed'] = twin.completeness_score >= 0.85 and len(results['missing_fields']) <= 2
        results['is_complete'] = twin.status == TwinStatus.COMPLETE
        
        return results
    
    def get_required_questions(self, twin: DigitalTwin) -> List[str]:
        """الحصول على الأسئلة المطلوبة لإكمال النسخة"""
        required = []
        
        if not twin.identity.get('name'):
            required.append('q001')
        if not twin.identity.get('age'):
            required.append('q001')
        if not twin.identity.get('occupation'):
            required.append('q001')
        
        if len(twin.values) < 3:
            required.append('q006')
        
        if len(twin.fears) < 1:
            required.append('q012')
        
        return list(set(required))