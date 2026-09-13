"""
AFTER AI - النظام الذكي لمحاكاة الذات والزمن
Core Module - النواة الرئيسية للنظام
"""

import json
import os
from typing import Dict, List, Optional, Any
from datetime import datetime
import hashlib
import random

class AfterAI:
    """النظام الرئيسي لـ AFTER AI"""
    
    def __init__(self, data_path: str = "./data"):
        """
        تهيئة النظام
        
        Args:
            data_path: مسار مجلد البيانات
        """
        self.data_path = data_path
        self.user_id = None
        self.profile = None
        self._load_models()
        self._init_data_folders()
        
    def _init_data_folders(self):
        """إنشاء مجلدات البيانات إذا لم تكن موجودة"""
        folders = [
            f"{self.data_path}/profiles",
            f"{self.data_path}/paths",
            f"{self.data_path}/conversations",
            f"{self.data_path}/rituals"
        ]
        for folder in folders:
            os.makedirs(folder, exist_ok=True)
    
    def _load_models(self):
        """تحميل النماذج والمكونات"""
        try:
            from models.profile_model import ProfileModel
            from models.path_model import PathModel
            from models.future_self_model import FutureSelfModel
            from memory.graph_memory import GraphMemory
            
            self.profile_model = ProfileModel()
            self.path_model = PathModel()
            self.future_self_model = FutureSelfModel()
            self.memory = GraphMemory(self.data_path)
        except ImportError as e:
            print(f"⚠️ خطأ في تحميل النماذج: {e}")
            # إنشاء النماذج بشكل مبسط إذا تعذر التحميل
            self._create_fallback_models()
    
    def _create_fallback_models(self):
        """إنشاء نماذج مبسطة في حالة عدم وجود الملفات"""
        from models.profile_model import ProfileModel
        from models.path_model import PathModel
        from models.future_self_model import FutureSelfModel
        
        self.profile_model = ProfileModel()
        self.path_model = PathModel()
        self.future_self_model = FutureSelfModel()
        self.memory = GraphMemory(self.data_path)
    
    def create_user_profile(self, answers: List[Dict]) -> Dict:
        """
        إنشاء ملف شخصي للمستخدم من الإجابات
        
        Args:
            answers: قائمة بالإجابات [{"question": "...", "answer": "..."}]
        
        Returns:
            Dict: الملف الشخصي للمستخدم
        """
        # تحليل الإجابات
        profile = self.profile_model.analyze(answers)
        
        # إنشاء ID فريد
        user_id = hashlib.md5(str(answers).encode()).hexdigest()[:16]
        profile['id'] = user_id
        profile['created_at'] = datetime.now().isoformat()
        profile['answers'] = answers
        
        # تخزين في الذاكرة
        self.user_id = user_id
        self.profile = profile
        self.memory.store_profile(user_id, profile)
        
        # حفظ في ملف
        self._save_profile(user_id, profile)
        
        return profile
    
    def generate_paths(self, user_id: Optional[str] = None) -> Dict:
        """
        توليد المسارات المستقبلية المحتملة
        
        Args:
            user_id: معرف المستخدم (اختياري)
        
        Returns:
            Dict: 5 مسارات مستقبلية
        """
        if not user_id:
            user_id = self.user_id
            
        if not user_id:
            raise ValueError("لم يتم تحديد مستخدم")
        
        # جلب الملف الشخصي
        profile = self.memory.get_profile(user_id)
        if not profile:
            profile = self._load_profile(user_id)
            
        if not profile:
            raise ValueError(f"المستخدم {user_id} غير موجود")
        
        # توليد المسارات
        paths = self.path_model.generate(profile)
        
        # حفظ المسارات
        self._save_paths(user_id, paths)
        
        return paths
    
    def meet_future_self(self, user_id: Optional[str] = None, 
                        path: str = "current") -> Dict:
        """
        لقاء مع الذات المستقبلية
        
        Args:
            user_id: معرف المستخدم
            path: نوع المسار (current, optimistic, challenging, unexpected, chosen)
        
        Returns:
            Dict: حوار مع الذات المستقبلية
        """
        if not user_id:
            user_id = self.user_id
            
        if not user_id:
            raise ValueError("لم يتم تحديد مستخدم")
        
        profile = self.memory.get_profile(user_id)
        if not profile:
            profile = self._load_profile(user_id)
            
        if not profile:
            raise ValueError(f"المستخدم {user_id} غير موجود")
        
        # توليد حوار مع الذات المستقبلية
        dialogue = self.future_self_model.generate_dialogue(profile, path)
        
        # حفظ الحوار
        self._save_conversation(user_id, dialogue)
        
        return dialogue
    
    def return_ritual(self, user_id: Optional[str] = None) -> Dict:
        """
        طقوس العودة - استخلاص الدروس والعبر
        
        Args:
            user_id: معرف المستخدم
        
        Returns:
            Dict: الدروس المستخلصة والخطوات العملية
        """
        if not user_id:
            user_id = self.user_id
            
        if not user_id:
            raise ValueError("لم يتم تحديد مستخدم")
        
        profile = self.memory.get_profile(user_id)
        if not profile:
            profile = self._load_profile(user_id)
            
        if not profile:
            raise ValueError(f"المستخدم {user_id} غير موجود")
        
        # توليد طقوس العودة
        ritual = self.future_self_model.generate_return_ritual(profile)
        
        # حفظ الطقوس
        self._save_ritual(user_id, ritual)
        
        return ritual
    
    def get_profile(self, user_id: str) -> Optional[Dict]:
        """الحصول على الملف الشخصي لمستخدم"""
        profile = self.memory.get_profile(user_id)
        if not profile:
            profile = self._load_profile(user_id)
        return profile
    
    def get_paths(self, user_id: str) -> Optional[Dict]:
        """الحصول على المسارات المحفوظة لمستخدم"""
        path_file = f"{self.data_path}/paths/{user_id}.json"
        if os.path.exists(path_file):
            with open(path_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        return None
    
    def get_all_users(self) -> List[str]:
        """الحصول على قائمة بجميع المستخدمين"""
        profiles_dir = f"{self.data_path}/profiles"
        if os.path.exists(profiles_dir):
            files = os.listdir(profiles_dir)
            return [f.replace('.json', '') for f in files if f.endswith('.json')]
        return []
    
    def delete_user(self, user_id: str) -> bool:
        """حذف مستخدم وجميع بياناته"""
        try:
            # حذف الملف الشخصي
            profile_path = f"{self.data_path}/profiles/{user_id}.json"
            if os.path.exists(profile_path):
                os.remove(profile_path)
            
            # حذف المسارات
            paths_path = f"{self.data_path}/paths/{user_id}.json"
            if os.path.exists(paths_path):
                os.remove(paths_path)
            
            # حذف من الذاكرة
            self.memory.delete_user(user_id)
            
            return True
        except Exception as e:
            print(f"خطأ في حذف المستخدم: {e}")
            return False
    
    def _save_profile(self, user_id: str, profile: Dict):
        """حفظ الملف الشخصي في ملف"""
        path = f"{self.data_path}/profiles/{user_id}.json"
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(profile, f, ensure_ascii=False, indent=2)
    
    def _load_profile(self, user_id: str) -> Optional[Dict]:
        """تحميل الملف الشخصي من ملف"""
        path = f"{self.data_path}/profiles/{user_id}.json"
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8') as f:
                return json.load(f)
        return None
    
    def _save_paths(self, user_id: str, paths: Dict):
        """حفظ المسارات في ملف"""
        path = f"{self.data_path}/paths/{user_id}.json"
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(paths, f, ensure_ascii=False, indent=2)
    
    def _save_conversation(self, user_id: str, dialogue: Dict):
        """حفظ المحادثة في ملف"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        path = f"{self.data_path}/conversations/{user_id}_{timestamp}.json"
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(dialogue, f, ensure_ascii=False, indent=2)
    
    def _save_ritual(self, user_id: str, ritual: Dict):
        """حفظ طقوس العودة في ملف"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        path = f"{self.data_path}/rituals/{user_id}_{timestamp}.json"
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(ritual, f, ensure_ascii=False, indent=2)
    
    def export_user_data(self, user_id: str) -> Dict:
        """تصدير جميع بيانات المستخدم"""
        return {
            'profile': self.get_profile(user_id),
            'paths': self.get_paths(user_id),
            'user_id': user_id,
            'exported_at': datetime.now().isoformat()
        }