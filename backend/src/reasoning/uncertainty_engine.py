# src/reasoning/uncertainty_engine.py
from typing import Dict, Any, List, Optional, Tuple
from enum import Enum
import math
import random

class UncertaintyLevel(str, Enum):
    VERY_LOW = "very_low"      # 0-0.15
    LOW = "low"                # 0.15-0.35
    MEDIUM = "medium"          # 0.35-0.55
    HIGH = "high"              # 0.55-0.75
    VERY_HIGH = "very_high"    # 0.75-1.0

class UncertaintyEngine:
    """محرك عدم اليقين - حساب مستوى عدم اليقين في السيناريوهات"""
    
    def __init__(self):
        self.factors_weights = {
            "data_completeness": 0.25,
            "consistency_score": 0.25,
            "prediction_horizon": 0.15,
            "external_factors": 0.20,
            "user_consistency": 0.15
        }
    
    def calculate_uncertainty(
        self,
        scenario: Dict[str, Any],
        digital_self: Dict[str, Any],
        user_history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """حساب مستوى عدم اليقين لسيناريو معين"""
        
        # حساب كل عامل
        data_completeness = self._calculate_data_completeness(digital_self)
        consistency_score = self._calculate_consistency(user_history)
        prediction_horizon = self._calculate_prediction_horizon(scenario)
        external_factors = self._calculate_external_factors(scenario)
        user_consistency = self._calculate_user_consistency(digital_self, user_history)
        
        # حساب الدرجة النهائية
        total_uncertainty = (
            data_completeness * self.factors_weights["data_completeness"] +
            consistency_score * self.factors_weights["consistency_score"] +
            prediction_horizon * self.factors_weights["prediction_horizon"] +
            external_factors * self.factors_weights["external_factors"] +
            user_consistency * self.factors_weights["user_consistency"]
        )
        
        # تحديد المستوى
        level = self._get_uncertainty_level(total_uncertainty)
        
        return {
            "total_uncertainty": total_uncertainty,
            "level": level,
            "factors": {
                "data_completeness": data_completeness,
                "consistency_score": consistency_score,
                "prediction_horizon": prediction_horizon,
                "external_factors": external_factors,
                "user_consistency": user_consistency
            },
            "explanation": self._generate_explanation(total_uncertainty, level)
        }
    
    def _calculate_data_completeness(self, digital_self: Dict[str, Any]) -> float:
        """حساب مدى اكتمال البيانات"""
        total_fields = 0
        filled_fields = 0
        
        # التحقق من الحقول المهمة
        important_fields = [
            "personality", "values", "goals", "fears", 
            "habits", "occupation", "age", "education"
        ]
        
        for field in important_fields:
            total_fields += 1
            if field in digital_self and digital_self[field]:
                filled_fields += 1
        
        # نسبة الاكتمال
        completeness = filled_fields / total_fields if total_fields > 0 else 0
        
        # عدم اليقين عالٍ عندما تكون البيانات غير مكتملة
        return 1.0 - completeness
    
    def _calculate_consistency(self, user_history: List[Dict[str, Any]]) -> float:
        """حساب مدى اتساق سلوك المستخدم"""
        if not user_history or len(user_history) < 2:
            return 0.8  # عدم كفاية بيانات -> عدم يقين عالٍ
        
        # تحليل الاتساق (تبسيط)
        inconsistent_count = 0
        total_entries = len(user_history)
        
        for i in range(1, len(user_history)):
            prev = user_history[i-1]
            curr = user_history[i]
            
            # التحقق من التناقضات في القيم
            if prev.get("values") and curr.get("values"):
                prev_values = set(prev["values"])
                curr_values = set(curr["values"])
                if len(prev_values.intersection(curr_values)) < 2:
                    inconsistent_count += 1
        
        inconsistency_ratio = inconsistent_count / total_entries if total_entries > 0 else 0
        
        # عدم اليقين = نسبة التناقض
        return min(1.0, inconsistency_ratio + 0.1)
    
    def _calculate_prediction_horizon(self, scenario: Dict[str, Any]) -> float:
        """حساب أثر المدى الزمني على عدم اليقين"""
        # استخراج المدى الزمني
        timeline = scenario.get("timeline", [])
        if not timeline:
            return 0.5
        
        last_year = timeline[-1].get("year", 0)
        current_year = datetime.now().year
        horizon_years = last_year - current_year if last_year > current_year else 0
        
        # عدم اليقين يزيد مع المدى الزمني
        uncertainty = min(1.0, horizon_years / 30)
        
        return uncertainty
    
    def _calculate_external_factors(self, scenario: Dict[str, Any]) -> float:
        """حساب تأثير العوامل الخارجية"""
        # استخراج الأحداث الخارجية
        events = scenario.get("key_events", [])
        external_events = [e for e in events if e.get("is_external", False)]
        
        # عدد الأحداث الخارجية مقارنة بالكل
        ratio = len(external_events) / len(events) if events else 0
        
        # عدم اليقين يزيد مع كثرة العوامل الخارجية
        return min(1.0, ratio + 0.2)
    
    def _calculate_user_consistency(self, digital_self: Dict[str, Any], history: List[Dict]) -> float:
        """حساب اتساق المستخدم مع الذات الرقمية"""
        if not history:
            return 0.7
        
        # مقارنة القيم الحالية مع التاريخ
        current_values = set(digital_self.get("values", []))
        historical_values = set()
        for h in history:
            historical_values.update(h.get("values", []))
        
        if not historical_values:
            return 0.5
        
        # نسبة التطابق
        overlap = len(current_values.intersection(historical_values))
        ratio = overlap / len(historical_values) if historical_values else 0
        
        # عدم اليقين عالٍ عندما يكون هناك تغير كبير في القيم
        return 1.0 - ratio
    
    def _get_uncertainty_level(self, score: float) -> str:
        """تحديد مستوى عدم اليقين"""
        if score < 0.15:
            return UncertaintyLevel.VERY_LOW
        elif score < 0.35:
            return UncertaintyLevel.LOW
        elif score < 0.55:
            return UncertaintyLevel.MEDIUM
        elif score < 0.75:
            return UncertaintyLevel.HIGH
        else:
            return UncertaintyLevel.VERY_HIGH
    
    def _generate_explanation(self, score: float, level: str) -> str:
        """توليد شرح لمستوى عدم اليقين"""
        explanations = {
            UncertaintyLevel.VERY_LOW: "الثقة في هذا السيناريو عالية جداً بناءً على البيانات المتوفرة.",
            UncertaintyLevel.LOW: "الثقة في هذا السيناريو جيدة مع هامش صغير للخطأ.",
            UncertaintyLevel.MEDIUM: "هذا السيناريو محتمل ولكن هناك عوامل غير مؤكدة.",
            UncertaintyLevel.HIGH: "هناك العديد من العوامل غير المعروفة التي تؤثر على هذا السيناريو.",
            UncertaintyLevel.VERY_HIGH: "هذا السيناريو غير مؤكد جداً ويعتمد على افتراضات عديدة."
        }
        
        return explanations.get(level, "مستوى عدم يقين متوسط.")