# backend/src/agents/simulation_agent.py
"""
وكيل المحاكاة - توليد المسارات المستقبلية
"""

from typing import Dict, List, Optional
from datetime import datetime
import random
import sys
import os

# ✅ إضافة المسار الصحيح
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from agents.base_agent import BaseAgent

try:
    from core.error_ai import AgentError
except ImportError:
    class AgentError(Exception):
        pass

class SimulationAgent(BaseAgent):
    """وكيل المحاكاة - توليد المسارات المستقبلية"""
    
    def __init__(self, db=None, data_path: str = "./data"):
        super().__init__(db, data_path)
    
    def generate_paths(self, user_id: str, profile: Dict) -> Dict:
        """توليد المسارات المستقبلية"""
        try:
            self.validate_input(
                {'user_id': user_id, 'profile': profile},
                ['user_id', 'profile']
            )
            
            paths = {
                'current': self._generate_current_path(profile),
                'optimistic': self._generate_optimistic_path(profile),
                'challenging': self._generate_challenging_path(profile),
                'unexpected': self._generate_unexpected_path(profile),
                'chosen': self._generate_chosen_path(profile)
            }
            
            self._save_json(
                f"{self.data_path}/paths/{user_id}.json",
                paths
            )
            
            self.log_activity(
                "SimulationAgent",
                "generate_paths",
                {"user_id": user_id, "paths_count": len(paths)}
            )
            
            return paths
            
        except Exception as e:
            raise AgentError(f"Failed to generate paths: {str(e)}")
    
    def _generate_current_path(self, profile: Dict) -> Dict:
        age = profile.get('age', 30)
        events = []
        for year in range(1, 11):
            if year % 2 == 0:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': random.choice([
                        'تطور طبيعي في الحياة المهنية',
                        'تحسن في العلاقات الشخصية',
                        'استمرار في الروتين اليومي'
                    ])
                })
        
        return {
            'name': 'مسار الاستمرارية',
            'description': 'استمرار النمط الحالي مع تطور طبيعي',
            'probability': 0.5,
            'events': events,
            'years': 10
        }
    
    def _generate_optimistic_path(self, profile: Dict) -> Dict:
        age = profile.get('age', 30)
        events = []
        for year in range(1, 11):
            if year <= 3:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'بدء تحقيق الأهداف وتطوير الذات'
                })
            elif year <= 6:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'تحقيق إنجازات مهمة في العمل والحياة'
                })
            else:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'استقرار ونجاح مستدام'
                })
        
        return {
            'name': 'مسار الإنجاز',
            'description': 'تحقيق الأهداف والتغلب على التحديات بنجاح',
            'probability': 0.3,
            'events': events,
            'years': 10,
            'success_factors': self._identify_success_factors(profile)
        }
    
    def _generate_challenging_path(self, profile: Dict) -> Dict:
        age = profile.get('age', 30)
        events = []
        for year in range(1, 11):
            if year <= 3:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'مواجهة تحديات وصعوبات غير متوقعة'
                })
            elif year <= 6:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'استمرار التحديات والضغوط'
                })
            else:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'بداية التعافي والتعلم من التجارب'
                })
        
        return {
            'name': 'مسار التحدي',
            'description': 'مواجهة التحديات والصعوبات المستمرة',
            'probability': 0.2,
            'events': events,
            'years': 10
        }
    
    def _generate_unexpected_path(self, profile: Dict) -> Dict:
        age = profile.get('age', 30)
        turning_point = random.randint(3, 7)
        events = []
        for year in range(1, 11):
            if year < turning_point:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'حياة مستقرة روتينية'
                })
            elif year == turning_point:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': '🔀 تحول مفاجئ يغير مسار الحياة!'
                })
            else:
                events.append({
                    'year': year,
                    'age': age + year,
                    'event': 'بناء حياة جديدة على أسس مختلفة'
                })
        
        return {
            'name': 'مسار التحول',
            'description': 'تغيرات مفاجئة تغير مسار الحياة',
            'probability': 0.1,
            'events': events,
            'years': 10,
            'turning_point': turning_point
        }
    
    def _generate_chosen_path(self, profile: Dict) -> Dict:
        return {
            'name': 'مسارك المختار',
            'description': 'مسار تصممه بنفسك وفق قيمك وأهدافك',
            'probability': 0.0,
            'is_customizable': True,
            'suggestions': self._generate_suggestions(profile)
        }
    
    def _identify_success_factors(self, profile: Dict) -> List[str]:
        factors = []
        values = profile.get('values', [])
        for value in values:
            if value == 'الاستقلالية':
                factors.append('القدرة على اتخاذ قرارات مستقلة')
            elif value == 'الإنجاز':
                factors.append('الدافع العالي لتحقيق الأهداف')
            elif value == 'العائلة':
                factors.append('الدعم العائلي القوي')
        return factors[:4]
    
    def _generate_suggestions(self, profile: Dict) -> List[str]:
        suggestions = []
        for value in profile.get('values', [])[:2]:
            suggestions.append(f'ركّز على تعزيز قيمة "{value}" في حياتك')
        for goal in profile.get('goals', [])[:2]:
            suggestions.append(f'اعمل على تحقيق هدفك: {goal[:50]}...')
        return suggestions