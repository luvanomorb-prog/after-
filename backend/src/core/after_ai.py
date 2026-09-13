# backend/src/core/after_ai.py
"""
AFTER AI - النواة الرئيسية للنظام
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from typing import Dict, List, Optional, Any
from datetime import datetime
import json
import hashlib

class AfterAI:
    """النظام الرئيسي لـ AFTER AI"""
    
    def __init__(self, data_path: str = "./data"):
        self.data_path = data_path
        self.user_id = None
        self.profile = None
        self._init_data_folders()
        
    def _init_data_folders(self):
        """إنشاء مجلدات البيانات"""
        folders = [
            f"{self.data_path}/profiles",
            f"{self.data_path}/paths",
            f"{self.data_path}/conversations"
        ]
        for folder in folders:
            os.makedirs(folder, exist_ok=True)
    
    def create_user_profile(self, answers: List[Dict]) -> Dict:
        """إنشاء ملف شخصي للمستخدم"""
        user_id = hashlib.md5(str(answers).encode()).hexdigest()[:16]
        
        profile = {
            'id': user_id,
            'answers': answers,
            'created_at': datetime.now().isoformat(),
            'values': self._extract_values(answers),
            'goals': self._extract_goals(answers),
            'fears': self._extract_fears(answers)
        }
        
        self.user_id = user_id
        self.profile = profile
        self._save_profile(user_id, profile)
        
        return profile
    
    def _extract_values(self, answers: List[Dict]) -> List[str]:
        """استخراج القيم من الإجابات"""
        values = []
        value_keywords = {
            'الاستقلالية': ['استقلال', 'حرية', 'قراري'],
            'العائلة': ['عائلة', 'أهل', 'أولاد'],
            'الإنجاز': ['نجاح', 'إنجاز', 'هدف'],
            'الأمان': ['أمان', 'استقرار', 'حماية'],
            'المعرفة': ['علم', 'تعلم', 'معرفة']
        }
        
        all_text = " ".join([a.get('answer', '') for a in answers])
        
        for value, keywords in value_keywords.items():
            for keyword in keywords:
                if keyword in all_text:
                    values.append(value)
                    break
        
        return values[:5]
    
    def _extract_goals(self, answers: List[Dict]) -> List[str]:
        """استخراج الأهداف من الإجابات"""
        goals = []
        goal_patterns = ['أريد', 'اريد', 'أسعى', 'أطمح', 'أخطط', 'هدفي']
        
        for answer in answers:
            text = answer.get('answer', '')
            for pattern in goal_patterns:
                if pattern in text:
                    # استخراج الجملة التي تحتوي على الهدف
                    parts = text.split(pattern)
                    if len(parts) > 1:
                        goal_text = parts[1].split('.')[0].strip()
                        if len(goal_text) > 5:
                            goals.append(goal_text)
        
        return goals[:5]
    
    def _extract_fears(self, answers: List[Dict]) -> List[str]:
        """استخراج المخاوف من الإجابات"""
        fears = []
        fear_keywords = ['خوف', 'أخاف', 'خائفة', 'خائف', 'خشي']
        
        for answer in answers:
            text = answer.get('answer', '')
            for keyword in fear_keywords:
                if keyword in text:
                    parts = text.split(keyword)
                    if len(parts) > 1:
                        fear_text = parts[1].split('.')[0].strip()
                        if len(fear_text) > 5:
                            fears.append(fear_text)
        
        return fears[:3]
    
    def _save_profile(self, user_id: str, profile: Dict):
        """حفظ الملف الشخصي"""
        path = f"{self.data_path}/profiles/{user_id}.json"
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(profile, f, ensure_ascii=False, indent=2)
    
    def generate_paths(self, user_id: Optional[str] = None) -> Dict:
        """توليد المسارات المستقبلية"""
        if not user_id:
            user_id = self.user_id
        
        return {
            'current': {
                'name': 'مسار الاستمرارية',
                'description': 'استمرار النمط الحالي',
                'probability': 0.5
            },
            'optimistic': {
                'name': 'مسار الإنجاز',
                'description': 'تحقيق الأهداف والنجاح',
                'probability': 0.3
            },
            'challenging': {
                'name': 'مسار التحدي',
                'description': 'مواجهة التحديات والصعوبات',
                'probability': 0.2
            }
        }
    
    def meet_future_self(self, user_id: Optional[str] = None) -> Dict:
        """لقاء مع الذات المستقبلية"""
        return {
            'future_self': {
                'age': 50,
                'wisdom': 0.8
            },
            'conversation': [
                {'speaker': 'future_self', 'text': 'مرحباً، أنا أنت في المستقبل'},
                {'speaker': 'present_self', 'text': 'هل حققت أهدافي؟'},
                {'speaker': 'future_self', 'text': 'نعم، لكن الأهم كان الرحلة نفسها'}
            ],
            'lessons': [
                'الحياة رحلة وليست وجهة',
                'استثمر في علاقاتك'
            ]
        }
