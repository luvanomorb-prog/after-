# src/future_self/age_evolution.py
from typing import Dict, Any, List, Optional
from enum import Enum
from datetime import datetime, timedelta

class AgeStage(str, Enum):
    YOUNG_ADULT = "young_adult"      # 20-35
    MIDDLE_AGE = "middle_age"        # 36-55
    SENIOR = "senior"                # 56-75
    ELDER = "elder"                  # 75+

class PersonalityDimension(str, Enum):
    WISDOM = "wisdom"
    PATIENCE = "patience"
    REFLECTIVENESS = "reflectiveness"
    EMOTIONAL_REGULATION = "emotional_regulation"
    OPENNESS = "openness"
    CONSCIENTIOUSNESS = "conscientiousness"
    EXTRAVERSION = "extraversion"
    AGREEABLENESS = "agreeableness"
    RISK_TOLERANCE = "risk_tolerance"
    SOCIAL_PREFERENCE = "social_preference"

class AgeEvolution:
    """تطور الشخصية مع التقدم في العمر"""
    
    def __init__(self):
        self.evolution_factors = {
            AgeStage.YOUNG_ADULT: {
                PersonalityDimension.WISDOM: 0.3,
                PersonalityDimension.PATIENCE: 0.4,
                PersonalityDimension.REFLECTIVENESS: 0.4,
                PersonalityDimension.EMOTIONAL_REGULATION: 0.5,
                PersonalityDimension.OPENNESS: 0.8,
                PersonalityDimension.CONSCIENTIOUSNESS: 0.5,
                PersonalityDimension.EXTRAVERSION: 0.7,
                PersonalityDimension.AGREEABLENESS: 0.6,
                PersonalityDimension.RISK_TOLERANCE: 0.8,
                PersonalityDimension.SOCIAL_PREFERENCE: 0.7
            },
            AgeStage.MIDDLE_AGE: {
                PersonalityDimension.WISDOM: 0.6,
                PersonalityDimension.PATIENCE: 0.7,
                PersonalityDimension.REFLECTIVENESS: 0.6,
                PersonalityDimension.EMOTIONAL_REGULATION: 0.7,
                PersonalityDimension.OPENNESS: 0.6,
                PersonalityDimension.CONSCIENTIOUSNESS: 0.8,
                PersonalityDimension.EXTRAVERSION: 0.6,
                PersonalityDimension.AGREEABLENESS: 0.7,
                PersonalityDimension.RISK_TOLERANCE: 0.5,
                PersonalityDimension.SOCIAL_PREFERENCE: 0.6
            },
            AgeStage.SENIOR: {
                PersonalityDimension.WISDOM: 0.8,
                PersonalityDimension.PATIENCE: 0.9,
                PersonalityDimension.REFLECTIVENESS: 0.8,
                PersonalityDimension.EMOTIONAL_REGULATION: 0.8,
                PersonalityDimension.OPENNESS: 0.5,
                PersonalityDimension.CONSCIENTIOUSNESS: 0.7,
                PersonalityDimension.EXTRAVERSION: 0.5,
                PersonalityDimension.AGREEABLENESS: 0.8,
                PersonalityDimension.RISK_TOLERANCE: 0.3,
                PersonalityDimension.SOCIAL_PREFERENCE: 0.5
            },
            AgeStage.ELDER: {
                PersonalityDimension.WISDOM: 0.9,
                PersonalityDimension.PATIENCE: 1.0,
                PersonalityDimension.REFLECTIVENESS: 0.9,
                PersonalityDimension.EMOTIONAL_REGULATION: 0.9,
                PersonalityDimension.OPENNESS: 0.4,
                PersonalityDimension.CONSCIENTIOUSNESS: 0.6,
                PersonalityDimension.EXTRAVERSION: 0.4,
                PersonalityDimension.AGREEABLENESS: 0.9,
                PersonalityDimension.RISK_TOLERANCE: 0.2,
                PersonalityDimension.SOCIAL_PREFERENCE: 0.4
            }
        }
        
        self.common_regrets = {
            AgeStage.YOUNG_ADULT: [
                "عدم المخاطرة في المهنة",
                "عدم السفر بما فيه الكفاية",
                "عدم قول الحقيقة في العلاقات"
            ],
            AgeStage.MIDDLE_AGE: [
                "قضاء وقت طويل في العمل",
                "إهمال الصحة",
                "تأجيل الأحلام"
            ],
            AgeStage.SENIOR: [
                "عدم قضاء وقت كاف مع العائلة",
                "الخوف من التغيير",
                "عدم التعبير عن المشاعر"
            ],
            AgeStage.ELDER: [
                "عدم العيش بشكل كامل",
                "الندم على الغضب",
                "ترك الأمور دون حل"
            ]
        }
    
    def get_age_stage(self, age: int) -> AgeStage:
        """تحديد المرحلة العمرية"""
        if age <= 35:
            return AgeStage.YOUNG_ADULT
        elif age <= 55:
            return AgeStage.MIDDLE_AGE
        elif age <= 75:
            return AgeStage.SENIOR
        else:
            return AgeStage.ELDER
    
    def evolve_personality(
        self,
        base_personality: Dict[str, Any],
        target_age: int,
        path_events: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """تطوير الشخصية مع مرور الزمن"""
        
        # ✅ التأكد من أن target_age هو رقم
        if isinstance(target_age, str):
            try:
                target_age = int(target_age)
            except ValueError:
                target_age = 50
        
        # ✅ التأكد من أن base_personality هو قاموس
        if not isinstance(base_personality, dict):
            base_personality = {}
        
        # تحديد المرحلة العمرية
        stage = self.get_age_stage(target_age)
        stage_factors = self.evolution_factors.get(stage, self.evolution_factors[AgeStage.MIDDLE_AGE])
        
        # تطوير الأبعاد
        evolved = {}
        for dim in PersonalityDimension:
            # ✅ التأكد من أن القيم الأساسية هي أرقام
            base_value = float(base_personality.get(dim.value, 0.5))
            factor = float(stage_factors.get(dim, 0.5))
            
            # تأثير الأحداث على الشخصية
            event_impact = self._calculate_event_impact(dim.value, path_events)
            
            # حساب القيمة النهائية
            evolved_value = (base_value + factor) / 2 + event_impact
            evolved[dim.value] = max(0.0, min(1.0, evolved_value))
        
        # إضافة تأثيرات خاصة بالمرحلة
        evolved["stage"] = stage.value
        evolved["regrets"] = self.common_regrets.get(stage, [])
        evolved["wisdom_quote"] = self._get_wisdom_quote(stage)
        
        return evolved
    
    def _calculate_event_impact(
        self,
        dimension: str,
        events: List[Dict[str, Any]]
    ) -> float:
        """حساب تأثير الأحداث على أبعاد الشخصية"""
        impact = 0.0
        
        # ✅ التأكد من أن events هي قائمة
        if not isinstance(events, list):
            return 0.0
        
        for event in events:
            # ✅ التأكد من أن event هو قاموس
            if not isinstance(event, dict):
                continue
                
            # ✅ التحقق من وجود المفتاح impact_dimensions
            if dimension in event.get("impact_dimensions", []):
                # ✅ التأكد من أن القيمة رقم
                strength = event.get("impact_strength", 0.0)
                try:
                    impact += float(strength) * 0.1
                except (ValueError, TypeError):
                    impact += 0.0
        
        return min(0.3, max(-0.3, impact))
    
    def _get_wisdom_quote(self, stage: AgeStage) -> str:
        """اقتباسات الحكمة حسب المرحلة"""
        quotes = {
            AgeStage.YOUNG_ADULT: "الحياة تبدأ عندما تخرج من منطقة راحتك.",
            AgeStage.MIDDLE_AGE: "لا تؤجل ما يمكنك فعله اليوم، فالوقت لا ينتظر.",
            AgeStage.SENIOR: "الحكمة ليست في معرفة كل شيء، بل في معرفة ما يهم حقاً.",
            AgeStage.ELDER: "أجمل ما في الحياة ليس ما حققته، بل من أحببتهم على طول الطريق."
        }
        return quotes.get(stage, "الحياة رحلة تعلم مستمرة.")
    
    def get_communication_style(self, age: int, path_type: str) -> Dict[str, Any]:
        """الحصول على أسلوب التواصل حسب العمر والمسار"""
        
        # ✅ التأكد من أن age هو رقم
        if isinstance(age, str):
            try:
                age = int(age)
            except ValueError:
                age = 50
        
        # ✅ التأكد من أن age رقم صحيح
        if not isinstance(age, int):
            age = 50
        
        stage = self.get_age_stage(age)
        
        base_style = {
            AgeStage.YOUNG_ADULT: {
                "tone": "energetic",
                "pace": "fast",
                "formality": "low",
                "emotion": "high",
                "reflection": "low"
            },
            AgeStage.MIDDLE_AGE: {
                "tone": "balanced",
                "pace": "moderate",
                "formality": "medium",
                "emotion": "moderate",
                "reflection": "moderate"
            },
            AgeStage.SENIOR: {
                "tone": "calm",
                "pace": "slow",
                "formality": "high",
                "emotion": "moderate",
                "reflection": "high"
            },
            AgeStage.ELDER: {
                "tone": "serene",
                "pace": "very_slow",
                "formality": "high",
                "emotion": "low",
                "reflection": "very_high"
            }
        }
        
        style = base_style.get(stage, base_style[AgeStage.MIDDLE_AGE])
        
        # تعديل حسب المسار
        if path_type == "optimistic":
            style["emotion"] = "high"
            style["tone"] = "hopeful"
        elif path_type == "difficult":
            style["emotion"] = "high"
            style["tone"] = "somber"
        elif path_type == "unexpected":
            style["emotion"] = "moderate"
            style["tone"] = "mysterious"
        elif path_type == "chosen":
            style["emotion"] = "moderate"
            style["tone"] = "empowering"
        
        return style