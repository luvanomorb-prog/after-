# src/simulation/path_generator.py
from typing import Dict, Any, List, Optional, Tuple
from enum import Enum
from dataclasses import dataclass
import random
import json
from datetime import datetime, timedelta

class PathType(str, Enum):
    CURRENT = "current"          # المسار الحالي (استمرار الوضع)
    OPTIMISTIC = "optimistic"    # المسار المتفائل
    DIFFICULT = "difficult"      # المسار الصعب
    UNEXPECTED = "unexpected"    # المسار غير المتوقع
    CHOSEN = "chosen"            # المسار المختار من قبل المستخدم

class LifeArea(str, Enum):
    CAREER = "career"
    RELATIONSHIPS = "relationships"
    HEALTH = "health"
    FINANCES = "finances"
    PERSONAL_GROWTH = "personal_growth"
    FAMILY = "family"
    SOCIAL = "social"
    SPIRITUAL = "spiritual"

@dataclass
class ScenarioBranch:
    """فرع من سيناريو المستقبل"""
    path_type: PathType
    description_ar: str
    description_en: str
    probability: float  # 0-1
    key_events: List[Dict[str, Any]]
    outcomes: Dict[str, Any]
    uncertainty_level: float  # 0-1
    prerequisites: List[str]
    timeline: List[Dict[str, Any]]

class PathGenerator:
    """مولد المسارات الخمسة للمستقبل"""
    
    def __init__(self):
        self.base_factors = {
            "career_growth": 0.5,
            "relationship_health": 0.5,
            "financial_stability": 0.5,
            "personal_wellbeing": 0.5,
            "social_connection": 0.5,
            "learning_growth": 0.5
        }
    
    def generate_all_paths(
        self,
        digital_self: Dict[str, Any],
        user_decisions: List[Dict[str, Any]],
        user_goals: List[Dict[str, Any]],
        assumptions: Dict[str, Any] = None
    ) -> Dict[PathType, ScenarioBranch]:
        """توليد جميع المسارات الخمسة"""
        
        assumptions = assumptions or {}
        
        # استخراج عوامل المستخدم
        user_factors = self._extract_user_factors(digital_self, user_decisions, user_goals)
        
        # توليد كل مسار
        paths = {
            PathType.CURRENT: self._generate_current_path(user_factors, assumptions),
            PathType.OPTIMISTIC: self._generate_optimistic_path(user_factors, assumptions),
            PathType.DIFFICULT: self._generate_difficult_path(user_factors, assumptions),
            PathType.UNEXPECTED: self._generate_unexpected_path(user_factors, assumptions),
            PathType.CHOSEN: self._generate_chosen_path(user_factors, assumptions, user_goals)
        }
        
        return paths
    
    def _extract_user_factors(
        self,
        digital_self: Dict[str, Any],
        decisions: List[Dict[str, Any]],
        goals: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """استخراج عوامل المستخدم من الذات الرقمية"""
        
        personality = digital_self.get("personality", {})
        values = digital_self.get("values", [])
        habits = digital_self.get("habits", {})
        
        # حساب مؤشرات العوامل
        factors = {
            "career_growth": self._calculate_career_factor(decisions, goals),
            "relationship_health": self._calculate_relationship_factor(values, personality),
            "financial_stability": self._calculate_financial_factor(decisions, habits),
            "personal_wellbeing": self._calculate_wellbeing_factor(habits, values),
            "social_connection": self._calculate_social_factor(values, personality),
            "learning_growth": self._calculate_learning_factor(goals, habits),
            "risk_tolerance": personality.get("risk_tolerance", 0.5),
            "decision_style": personality.get("decision_style", "balanced"),
            "stress_response": personality.get("stress_response", "productive")
        }
        
        return factors
    
    def _calculate_career_factor(self, decisions: List[Dict], goals: List[Dict]) -> float:
        """حساب عامل التطور المهني"""
        # وجود أهداف مهنية
        career_goals = [g for g in goals if g.get("category") == "career"]
        career_decisions = [d for d in decisions if d.get("area") == "career"]
        
        base = 0.5
        if career_goals:
            base += 0.2
        if career_decisions:
            base += 0.1 * min(len(career_decisions), 3)
        
        return min(base, 1.0)
    
    def _calculate_relationship_factor(self, values: List[Dict], personality: Dict) -> float:
        """حساب عامل العلاقات"""
        relationship_values = [v for v in values if v.get("type") in ["family", "love", "friendship"]]
        
        base = 0.5
        if relationship_values:
            base += 0.2
        if personality.get("social", 0.5) > 0.6:
            base += 0.2
        
        return min(base, 1.0)
    
    def _calculate_financial_factor(self, decisions: List[Dict], habits: Dict) -> float:
        """حساب عامل الاستقرار المالي"""
        financial_habits = habits.get("financial", {})
        savings_rate = financial_habits.get("savings_rate", 0.1)
        
        base = 0.3 + (savings_rate * 2)
        return min(base, 1.0)
    
    def _calculate_wellbeing_factor(self, habits: Dict, values: List[Dict]) -> float:
        """حساب عامل الصحة النفسية والجسدية"""
        health_habits = habits.get("health", {})
        sleep_hours = health_habits.get("sleep", 7)
        exercise_freq = health_habits.get("exercise", 0)
        
        base = 0.4
        if sleep_hours >= 7:
            base += 0.2
        if exercise_freq >= 3:
            base += 0.2
        
        return min(base, 1.0)
    
    def _calculate_social_factor(self, values: List[Dict], personality: Dict) -> float:
        """حساب عامل التواصل الاجتماعي"""
        social_values = [v for v in values if v.get("type") in ["social", "friendship"]]
        
        base = 0.4
        if social_values:
            base += 0.2
        if personality.get("social", 0.5) > 0.5:
            base += 0.2
        
        return min(base, 1.0)
    
    def _calculate_learning_factor(self, goals: List[Dict], habits: Dict) -> float:
        """حساب عامل التعلم والنمو"""
        learning_goals = [g for g in goals if g.get("category") in ["learning", "growth"]]
        
        base = 0.3
        if learning_goals:
            base += 0.3
        if habits.get("reading", 0) > 0:
            base += 0.2
        
        return min(base, 1.0)
    
    def _generate_current_path(
        self,
        factors: Dict[str, Any],
        assumptions: Dict[str, Any]
    ) -> ScenarioBranch:
        """المسار الحالي - استمرار النمط الحالي"""
        
        # محاكاة استمرار العوامل الحالية
        years = [5, 10, 15, 20]
        events = []
        timeline = []
        
        current_year = datetime.now().year
        
        for i, year_offset in enumerate(years):
            year = current_year + year_offset
            events_year = []
            
            # تطبيق التغيرات التدريجية
            for area in LifeArea:
                factor = factors.get(area.value, 0.5)
                # التغير التدريجي مع مرور الوقت
                change = factor * (0.01 * year_offset)
                new_value = min(1.0, factor + change * (1 + random.uniform(-0.2, 0.2)))
                
                if new_value > 0.7:
                    events_year.append({
                        "area": area.value,
                        "event": f"تحسن ملحوظ في {area.value}",
                        "value": new_value
                    })
                elif new_value < 0.3:
                    events_year.append({
                        "area": area.value,
                        "event": f"تحديات في {area.value}",
                        "value": new_value
                    })
            
            events.extend(events_year)
            timeline.append({
                "year": year,
                "events": events_year[:3],
                "summary": f"استمرار الحياة مع تطورات في {', '.join([e['area'] for e in events_year[:3]])}"
            })
        
        # حساب الاحتمالية
        base_probability = 0.6 + (sum(factors.values()) / len(factors)) * 0.3
        
        return ScenarioBranch(
            path_type=PathType.CURRENT,
            description_ar="استمرار نمط حياتك الحالي مع تطورات تدريجية متوقعة",
            description_en="Continuation of your current lifestyle with gradual expected developments",
            probability=min(0.95, base_probability),
            key_events=events[:10],
            outcomes={
                "summary": "حياة مستقرة مع تطورات تدريجية",
                "challenges": ["روتين قد يسبب ملل", "فرص محدودة للتغيير الكبير"],
                "opportunities": ["استقرار مالي", "علاقات مستمرة", "خبرة متراكمة"]
            },
            uncertainty_level=0.2,
            prerequisites=[],
            timeline=timeline
        )
    
    def _generate_optimistic_path(
        self,
        factors: Dict[str, Any],
        assumptions: Dict[str, Any]
    ) -> ScenarioBranch:
        """المسار المتفائل - تحقيق الأهداف بنجاح"""
        
        years = [5, 10, 15, 20]
        events = []
        timeline = []
        
        current_year = datetime.now().year
        
        for i, year_offset in enumerate(years):
            year = current_year + year_offset
            events_year = []
            
            # تطبيق التغيرات الإيجابية
            for area in LifeArea:
                factor = factors.get(area.value, 0.5)
                # نمو قوي مع مرور الوقت
                growth = 0.7 * (1 - factor) * (year_offset / 10)
                new_value = min(1.0, factor + growth + 0.1)
                
                if new_value > 0.8:
                    events_year.append({
                        "area": area.value,
                        "event": f"نجاح كبير في {area.value}",
                        "value": new_value
                    })
                elif new_value > 0.6:
                    events_year.append({
                        "area": area.value,
                        "event": f"تحسن ممتاز في {area.value}",
                        "value": new_value
                    })
            
            events.extend(events_year)
            timeline.append({
                "year": year,
                "events": events_year[:4],
                "summary": f"تحقيق نجاحات في {', '.join([e['area'] for e in events_year[:4]])}"
            })
        
        return ScenarioBranch(
            path_type=PathType.OPTIMISTIC,
            description_ar="تحقيق أهدافك ونجاحات كبيرة في مختلف مجالات الحياة",
            description_en="Achieving your goals and major successes in various life areas",
            probability=0.15 + (sum(factors.values()) / len(factors)) * 0.3,
            key_events=events[:12],
            outcomes={
                "summary": "حياة مليئة بالنجاحات والإنجازات",
                "challenges": ["ضغوط النجاح", "الحفاظ على التوازن"],
                "opportunities": ["تحقيق الأحلام", "استقلال مالي", "سمعة ممتازة", "علاقات قوية"]
            },
            uncertainty_level=0.1,
            prerequisites=["تحقيق الأهداف المحددة", "استمرار التطوير الذاتي"],
            timeline=timeline
        )
    
    def _generate_difficult_path(
        self,
        factors: Dict[str, Any],
        assumptions: Dict[str, Any]
    ) -> ScenarioBranch:
        """المسار الصعب - استمرار التحديات والصعوبات"""
        
        years = [5, 10, 15, 20]
        events = []
        timeline = []
        
        current_year = datetime.now().year
        
        for i, year_offset in enumerate(years):
            year = current_year + year_offset
            events_year = []
            
            # تطبيق التغيرات السلبية
            for area in LifeArea:
                factor = factors.get(area.value, 0.5)
                # تراجع مع مرور الوقت
                decline = 0.3 * factor * (year_offset / 10)
                new_value = max(0.0, factor - decline - 0.1)
                
                if new_value < 0.3:
                    events_year.append({
                        "area": area.value,
                        "event": f"تحديات كبيرة في {area.value}",
                        "value": new_value
                    })
                elif new_value < 0.5:
                    events_year.append({
                        "area": area.value,
                        "event": f"صعوبات في {area.value}",
                        "value": new_value
                    })
            
            events.extend(events_year)
            timeline.append({
                "year": year,
                "events": events_year[:3],
                "summary": f"مواجهة تحديات في {', '.join([e['area'] for e in events_year[:3]])}"
            })
        
        return ScenarioBranch(
            path_type=PathType.DIFFICULT,
            description_ar="استمرار التحديات والصعوبات مع تراجع في بعض المجالات",
            description_en="Continuing challenges and difficulties with decline in some areas",
            probability=0.1 + (1 - sum(factors.values()) / len(factors)) * 0.2,
            key_events=events[:10],
            outcomes={
                "summary": "حياة مليئة بالتحديات والصعوبات",
                "challenges": ["ضغوط مالية", "مشاكل صحية", "تحديات في العلاقات", "تراجع مهني"],
                "opportunities": ["التعلم من الصعوبات", "بناء الصبر", "تطوير المرونة"]
            },
            uncertainty_level=0.3,
            prerequisites=["استمرار التحديات الحالية", "قلة الموارد"],
            timeline=timeline
        )
    
    def _generate_unexpected_path(
        self,
        factors: Dict[str, Any],
        assumptions: Dict[str, Any]
    ) -> ScenarioBranch:
        """المسار غير المتوقع - تغيرات مفاجئة وكبيرة"""
        
        years = [5, 10, 15, 20]
        events = []
        timeline = []
        
        current_year = datetime.now().year
        
        # أحداث غير متوقعة
        unexpected_events = [
            {"area": "career", "event": "فرصة مهنية غير متوقعة", "impact": "high"},
            {"area": "relationships", "event": "لقاء يغير الحياة", "impact": "high"},
            {"area": "finances", "event": "ثروة غير متوقعة", "impact": "medium"},
            {"area": "health", "event": "تحدي صحي مفاجئ", "impact": "high"},
            {"area": "personal_growth", "event": "اكتشاف ذاتي عميق", "impact": "high"},
            {"area": "family", "event": "تغير كبير في العائلة", "impact": "high"},
            {"area": "social", "event": "فرصة سفر غير متوقعة", "impact": "medium"},
            {"area": "spiritual", "event": "تحول روحي", "impact": "medium"}
        ]
        
        # اختيار بعض الأحداث العشوائية
        selected_events = random.sample(unexpected_events, min(5, len(unexpected_events)))
        
        for i, year_offset in enumerate(years):
            year = current_year + year_offset
            events_year = []
            
            # إضافة الأحداث غير المتوقعة
            if i < len(selected_events):
                event = selected_events[i]
                events_year.append({
                    "area": event["area"],
                    "event": event["event"],
                    "impact": event["impact"],
                    "is_unexpected": True
                })
            
            # تأثيرات أخرى
            for area in LifeArea:
                factor = factors.get(area.value, 0.5)
                # تغير عشوائي
                change = random.uniform(-0.4, 0.4) * (year_offset / 5)
                new_value = max(0.0, min(1.0, factor + change))
                
                if abs(new_value - factor) > 0.3:
                    events_year.append({
                        "area": area.value,
                        "event": f"تغير غير متوقع في {area.value}",
                        "value": new_value
                    })
            
            events.extend(events_year)
            timeline.append({
                "year": year,
                "events": events_year[:3],
                "summary": f"تغيرات غير متوقعة في {', '.join([e['area'] for e in events_year[:3]])}"
            })
        
        return ScenarioBranch(
            path_type=PathType.UNEXPECTED,
            description_ar="تغيرات مفاجئة وكبيرة تغير مسار حياتك بشكل جذري",
            description_en="Sudden and major changes that radically alter your life path",
            probability=0.05 + random.uniform(0, 0.1),
            key_events=events[:12],
            outcomes={
                "summary": "حياة مليئة بالمفاجآت والتغيرات",
                "challenges": ["عدم الاستقرار", "التكيف مع التغيرات"],
                "opportunities": ["فرص جديدة", "تغيير مسار الحياة", "اكتشافات غير متوقعة"]
            },
            uncertainty_level=0.8,
            prerequisites=[],
            timeline=timeline
        )
    
    def _generate_chosen_path(
        self,
        factors: Dict[str, Any],
        assumptions: Dict[str, Any],
        goals: List[Dict[str, Any]]
    ) -> ScenarioBranch:
        """المسار المختار - بناء مسار حسب رغبة المستخدم"""
        
        years = [5, 10, 15, 20]
        events = []
        timeline = []
        
        current_year = datetime.now().year
        
        # استخراج أهداف المستخدم
        user_goals = [g.get("description", "") for g in goals]
        
        for i, year_offset in enumerate(years):
            year = current_year + year_offset
            events_year = []
            
            # تطبيق الأهداف مع مرور الوقت
            for goal in user_goals[:3]:
                events_year.append({
                    "area": "chosen",
                    "event": f"تحقيق الهدف: {goal[:50]}",
                    "year_offset": year_offset,
                    "status": "completed" if year_offset > 5 else "in_progress"
                })
            
            # إضافة تطورات أخرى
            for area in LifeArea:
                factor = factors.get(area.value, 0.5)
                # نمو متوازن حسب اختيار المستخدم
                growth = (1 - factor) * (year_offset / 15)
                new_value = min(1.0, factor + growth)
                
                if new_value > 0.7:
                    events_year.append({
                        "area": area.value,
                        "event": f"تطور في {area.value} حسب الرغبة",
                        "value": new_value
                    })
            
            events.extend(events_year)
            timeline.append({
                "year": year,
                "events": events_year[:4],
                "summary": f"تحقيق الأهداف المختارة في {', '.join([e['event'][:30] for e in events_year[:4]])}"
            })
        
        return ScenarioBranch(
            path_type=PathType.CHOSEN,
            description_ar="المسار الذي تختاره بنفسك لتحقيق أهدافك",
            description_en="The path you choose yourself to achieve your goals",
            probability=0.3 + len(goals) * 0.1,
            key_events=events[:10],
            outcomes={
                "summary": "حياة حسب اختيارك وأهدافك",
                "challenges": ["المسؤولية الكاملة", "الالتزام بالقرارات"],
                "opportunities": ["تحقيق الذات", "الحرية في الاختيار", "بناء المستقبل المرغوب"]
            },
            uncertainty_level=0.4,
            prerequisites=["تحديد الأهداف بوضوح", "الالتزام بالقرارات"],
            timeline=timeline
        )