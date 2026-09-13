# src/simulation/scenario_engine.py
from typing import Dict, Any, List, Optional
from .path_generator import PathGenerator, PathType, ScenarioBranch
from ..reasoning.uncertainty_engine import UncertaintyEngine
from ..reasoning.consistency_checker import ConsistencyChecker
import json

class ScenarioEngine:
    """محرك السيناريوهات - يدمج جميع مكونات المحاكاة"""
    
    def __init__(self):
        self.path_generator = PathGenerator()
        self.uncertainty_engine = UncertaintyEngine()
        self.consistency_checker = ConsistencyChecker()
        self.current_scenarios = {}
    
    def generate_scenarios(
        self,
        digital_self: Dict[str, Any],
        user_decisions: List[Dict[str, Any]],
        user_history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """توليد جميع سيناريوهات المستقبل"""
        
        # استخراج الأهداف
        user_goals = digital_self.get("goals", [])
        
        # توليد المسارات
        all_paths = self.path_generator.generate_all_paths(
            digital_self,
            user_decisions,
            user_goals
        )
        
        # تطبيق التحقق من الاتساق وعدم اليقين على كل مسار
        processed_paths = {}
        for path_type, scenario in all_paths.items():
            scenario_dict = self._scenario_to_dict(scenario)
            
            # التحقق من الاتساق
            consistency = self.consistency_checker.check_consistency(
                scenario_dict,
                digital_self,
                user_history
            )
            
            # حساب عدم اليقين
            uncertainty = self.uncertainty_engine.calculate_uncertainty(
                scenario_dict,
                digital_self,
                user_history
            )
            
            # تخزين النتائج
            processed_paths[path_type.value] = {
                "scenario": scenario_dict,
                "consistency": consistency,
                "uncertainty": uncertainty,
                "status": "ready" if consistency["level"] != "inconsistent" else "needs_review"
            }
        
        self.current_scenarios = processed_paths
        
        return processed_paths
    
    def get_scenario(
        self,
        path_type: str
    ) -> Optional[Dict[str, Any]]:
        """الحصول على سيناريو محدد"""
        return self.current_scenarios.get(path_type)
    
    def get_all_scenarios(self) -> Dict[str, Any]:
        """الحصول على جميع السيناريوهات"""
        return self.current_scenarios
    
    def _scenario_to_dict(self, scenario: ScenarioBranch) -> Dict[str, Any]:
        """تحويل كائن السيناريو إلى قاموس"""
        return {
            "path_type": scenario.path_type.value,
            "description_ar": scenario.description_ar,
            "description_en": scenario.description_en,
            "probability": scenario.probability,
            "key_events": scenario.key_events,
            "outcomes": scenario.outcomes,
            "uncertainty_level": scenario.uncertainty_level,
            "prerequisites": scenario.prerequisites,
            "timeline": scenario.timeline
        }
    
    def get_visualization_data(self) -> Dict[str, Any]:
        """الحصول على بيانات للتصور"""
        return {
            "scenarios": self.current_scenarios,
            "paths": {
                "current": self._extract_path_summary("current"),
                "optimistic": self._extract_path_summary("optimistic"),
                "difficult": self._extract_path_summary("difficult"),
                "unexpected": self._extract_path_summary("unexpected"),
                "chosen": self._extract_path_summary("chosen")
            }
        }
    
    def _extract_path_summary(self, path_type: str) -> Dict[str, Any]:
        """استخراج ملخص للمسار"""
        scenario = self.current_scenarios.get(path_type)
        if not scenario:
            return {}
        
        return {
            "description": scenario["scenario"].get("description_ar", ""),
            "probability": scenario["scenario"].get("probability", 0),
            "consistency": scenario["consistency"]["level"],
            "uncertainty": scenario["uncertainty"]["level"],
            "key_events_count": len(scenario["scenario"].get("key_events", []))
        }