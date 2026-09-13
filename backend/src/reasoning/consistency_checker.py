# src/reasoning/consistency_checker.py
from typing import Dict, Any, List, Optional, Tuple
from enum import Enum
import json

class ConsistencyLevel(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INCONSISTENT = "inconsistent"

class ConsistencyChecker:
    """متحقق الاتساق - يمنع السيناريوهات العشوائية والمنطق غير المتسق"""
    
    def __init__(self):
        self.rules = self._load_rules()
    
    def _load_rules(self) -> Dict[str, Any]:
        """تحميل قواعد الاتساق"""
        return {
            "personality_consistency": {
                "weight": 0.3,
                "description": "اتساق السيناريو مع شخصية المستخدم"
            },
            "value_alignment": {
                "weight": 0.25,
                "description": "توافق السيناريو مع قيم المستخدم"
            },
            "historical_continuity": {
                "weight": 0.2,
                "description": "استمرارية مع تاريخ المستخدم"
            },
            "logical_flow": {
                "weight": 0.15,
                "description": "التدفق المنطقي للأحداث"
            },
            "causal_relationship": {
                "weight": 0.1,
                "description": "العلاقات السببية بين القرارات والنتائج"
            }
        }
    
    def check_consistency(
        self,
        scenario: Dict[str, Any],
        digital_self: Dict[str, Any],
        user_history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """التحقق من اتساق السيناريو"""
        
        results = {
            "personality_consistency": self._check_personality_consistency(scenario, digital_self),
            "value_alignment": self._check_value_alignment(scenario, digital_self),
            "historical_continuity": self._check_historical_continuity(scenario, user_history),
            "logical_flow": self._check_logical_flow(scenario),
            "causal_relationship": self._check_causal_relationships(scenario)
        }
        
        # حساب الدرجة الإجمالية
        total_score = 0
        for key, result in results.items():
            weight = self.rules.get(key, {}).get("weight", 0.2)
            total_score += result["score"] * weight
        
        # تحديد المستوى
        level = self._get_consistency_level(total_score)
        
        return {
            "total_score": total_score,
            "level": level,
            "details": results,
            "issues": self._get_issues(results),
            "recommendations": self._get_recommendations(results, level)
        }
    
    def _check_personality_consistency(
        self,
        scenario: Dict[str, Any],
        digital_self: Dict[str, Any]
    ) -> Dict[str, Any]:
        """التحقق من اتساق السيناريو مع شخصية المستخدم"""
        
        personality = digital_self.get("personality", {})
        risk_tolerance = personality.get("risk_tolerance", 0.5)
        decision_style = personality.get("decision_style", "balanced")
        
        # تحليل السيناريو
        events = scenario.get("key_events", [])
        risky_events = [e for e in events if e.get("risk_level", 0) > 0.7]
        cautious_events = [e for e in events if e.get("risk_level", 0) < 0.3]
        
        # تقييم الاتساق
        score = 1.0
        issues = []
        
        # تحقق من اتساق المخاطرة
        if risk_tolerance > 0.7 and len(cautious_events) > len(risky_events) * 2:
            score -= 0.3
            issues.append("السيناريو لا يتناسب مع ميل المستخدم للمخاطرة")
        
        if risk_tolerance < 0.3 and len(risky_events) > len(cautious_events) * 2:
            score -= 0.3
            issues.append("السيناريو يتضمن مخاطرة عالية لا تتناسب مع شخصية المستخدم")
        
        # تحقق من أسلوب القرار
        if decision_style == "analytical" and len(scenario.get("timeline", [])) < 3:
            score -= 0.2
            issues.append("السيراريو لا يعكس أسلوب التحليل المفرط للمستخدم")
        
        return {
            "score": max(0, score),
            "issues": issues,
            "level": "high" if score > 0.8 else ("medium" if score > 0.6 else "low")
        }
    
    def _check_value_alignment(
        self,
        scenario: Dict[str, Any],
        digital_self: Dict[str, Any]
    ) -> Dict[str, Any]:
        """التحقق من توافق السيناريو مع قيم المستخدم"""
        
        user_values = digital_self.get("values", [])
        user_value_types = [v.get("type", "") for v in user_values]
        
        # تحليل السيناريو
        events = scenario.get("key_events", [])
        value_violations = []
        
        # التحقق من انتهاكات القيم
        for value in user_value_types:
            value_events = [e for e in events if e.get("value_violation") == value]
            if value_events:
                value_violations.append(value)
        
        # حساب النتيجة
        if not user_values:
            score = 0.7  # غير كافٍ بيانات
        else:
            violation_ratio = len(value_violations) / len(user_values)
            score = max(0, 1 - violation_ratio)
        
        return {
            "score": score,
            "issues": [f"انتهاك قيمة: {v}" for v in value_violations],
            "level": "high" if score > 0.8 else ("medium" if score > 0.6 else "low")
        }
    
    def _check_historical_continuity(
        self,
        scenario: Dict[str, Any],
        user_history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """التحقق من استمرارية السيناريو مع تاريخ المستخدم"""
        
        if not user_history:
            return {"score": 0.5, "issues": ["لا توجد بيانات تاريخية"], "level": "medium"}
        
        # استخراج الأنماط التاريخية
        past_decisions = [h for h in user_history if h.get("decision")]
        past_outcomes = [h.get("outcome", {}) for h in user_history]
        
        # تحليل السيناريو
        events = scenario.get("key_events", [])
        scenario_outcomes = scenario.get("outcomes", {})
        
        # التحقق من التطابق مع الأنماط السابقة
        continuity_score = 1.0
        issues = []
        
        # التحقق من اتساق القرارات
        if past_decisions and not any(e.get("decision") for e in events):
            continuity_score -= 0.3
            issues.append("السيناريو يفتقر للقرارات المهمة التي تميز تاريخ المستخدم")
        
        # التحقق من نتائج متسقة
        if past_outcomes and len(past_outcomes) > 0:
            average_outcome = sum(o.get("score", 0.5) for o in past_outcomes) / len(past_outcomes)
            scenario_outcome = scenario_outcomes.get("average_score", 0.5)
            if abs(scenario_outcome - average_outcome) > 0.3:
                continuity_score -= 0.2
                issues.append("نتائج السيناريو غير متسقة مع تاريخ المستخدم")
        
        return {
            "score": max(0, continuity_score),
            "issues": issues,
            "level": "high" if continuity_score > 0.8 else ("medium" if continuity_score > 0.6 else "low")
        }
    
    def _check_logical_flow(self, scenario: Dict[str, Any]) -> Dict[str, Any]:
        """التحقق من التدفق المنطقي للأحداث"""
        
        timeline = scenario.get("timeline", [])
        events = scenario.get("key_events", [])
        
        if not timeline or len(timeline) < 2:
            return {"score": 0.5, "issues": ["خط زمني قصير جداً"], "level": "medium"}
        
        # التحقق من التسلسل المنطقي
        issues = []
        flow_score = 1.0
        
        for i in range(1, len(timeline)):
            prev_year = timeline[i-1].get("year", 0)
            curr_year = timeline[i].get("year", 0)
            if curr_year - prev_year < 1:
                flow_score -= 0.2
                issues.append(f"فجوة زمنية غير منطقية بين {prev_year} و {curr_year}")
            
            # التحقق من تطور الأحداث
            prev_events = timeline[i-1].get("events", [])
            curr_events = timeline[i].get("events", [])
            if not prev_events and not curr_events:
                flow_score -= 0.2
                issues.append(f"لا توجد أحداث في فترة {prev_year}-{curr_year}")
        
        return {
            "score": max(0, flow_score),
            "issues": issues,
            "level": "high" if flow_score > 0.8 else ("medium" if flow_score > 0.6 else "low")
        }
    
    def _check_causal_relationships(self, scenario: Dict[str, Any]) -> Dict[str, Any]:
        """التحقق من العلاقات السببية بين القرارات والنتائج"""
        
        events = scenario.get("key_events", [])
        causal_chains = scenario.get("causal_chains", [])
        
        if not events or len(events) < 3:
            return {"score": 0.4, "issues": ["لا يوجد سلاسل سببية كافية"], "level": "low"}
        
        # تحليل السلاسل السببية
        score = 0.7
        issues = []
        
        # التحقق من وجود علاقات سبب ونتيجة
        if not causal_chains:
            score -= 0.3
            issues.append("السيناريو يفتقر لعلاقات سببية واضحة")
        
        # التحقق من قوة السلاسل
        if causal_chains:
            avg_chain_length = sum(len(c) for c in causal_chains) / len(causal_chains) if causal_chains else 0
            if avg_chain_length < 2:
                score -= 0.2
                issues.append("السلاسل السببية قصيرة جداً")
        
        return {
            "score": max(0, score),
            "issues": issues,
            "level": "high" if score > 0.8 else ("medium" if score > 0.6 else "low")
        }
    
    def _get_consistency_level(self, score: float) -> str:
        """تحديد مستوى الاتساق"""
        if score > 0.8:
            return ConsistencyLevel.HIGH
        elif score > 0.6:
            return ConsistencyLevel.MEDIUM
        elif score > 0.4:
            return ConsistencyLevel.LOW
        else:
            return ConsistencyLevel.INCONSISTENT
    
    def _get_issues(self, results: Dict[str, Any]) -> List[str]:
        """استخراج جميع المشكلات"""
        issues = []
        for key, result in results.items():
            issues.extend(result.get("issues", []))
        return issues
    
    def _get_recommendations(self, results: Dict[str, Any], level: str) -> List[str]:
        """توليد توصيات للتحسين"""
        recommendations = []
        
        if level == ConsistencyLevel.LOW or level == ConsistencyLevel.INCONSISTENT:
            recommendations.append("🔍 تحسين اتساق الشخصية مع السيناريو")
            recommendations.append("📊 جمع المزيد من البيانات عن المستخدم")
            recommendations.append("🔄 تعديل الأحداث لتتناسب مع تاريخ المستخدم")
            recommendations.append("🧠 تعزيز العلاقات السببية بين القرارات والنتائج")
        
        if any(r["score"] < 0.6 for r in results.values()):
            recommendations.append("⚖️ مراجعة توافق السيناريو مع قيم المستخدم")
            recommendations.append("📝 إضافة المزيد من التفاصيل لتحسين التدفق المنطقي")
        
        return recommendations