"""
AFTER AI - memory/graph_memory.py
نظام الذاكرة الرسومي - تخزين واسترجاع البيانات
"""

import json
import os
from typing import Dict, List, Optional, Any
from datetime import datetime

class GraphMemory:
    """نظام الذاكرة الرسومي - محاكاة لقاعدة بيانات رسومية"""
    
    def __init__(self, data_path: str = "./data"):
        """
        تهيئة الذاكرة
        
        Args:
            data_path: مسار مجلد البيانات
        """
        self.data_path = data_path
        self.memory_file = f"{data_path}/memory.json"
        self._load_memory()
    
    def _load_memory(self):
        """تحميل الذاكرة من ملف"""
        if os.path.exists(self.memory_file):
            try:
                with open(self.memory_file, 'r', encoding='utf-8') as f:
                    self.memory = json.load(f)
            except:
                self.memory = {'users': {}, 'relations': [], 'nodes': {}}
        else:
            self.memory = {'users': {}, 'relations': [], 'nodes': {}}
    
    def _save_memory(self):
        """حفظ الذاكرة في ملف"""
        os.makedirs(self.data_path, exist_ok=True)
        with open(self.memory_file, 'w', encoding='utf-8') as f:
            json.dump(self.memory, f, ensure_ascii=False, indent=2)
    
    # ===== إدارة المستخدمين =====
    def store_profile(self, user_id: str, profile: Dict):
        """تخزين الملف الشخصي لمستخدم"""
        self.memory['users'][user_id] = {
            'profile': profile,
            'timestamp': profile.get('created_at', datetime.now().isoformat()),
            'last_updated': datetime.now().isoformat()
        }
        self._save_memory()
    
    def get_profile(self, user_id: str) -> Optional[Dict]:
        """استرجاع الملف الشخصي"""
        user = self.memory['users'].get(user_id)
        return user['profile'] if user else None
    
    def list_users(self) -> List[str]:
        """الحصول على قائمة بجميع المستخدمين"""
        return list(self.memory['users'].keys())
    
    def delete_user(self, user_id: str) -> bool:
        """حذف مستخدم"""
        if user_id in self.memory['users']:
            del self.memory['users'][user_id]
            # حذف العلاقات المرتبطة
            self.memory['relations'] = [
                r for r in self.memory['relations'] 
                if r['from'] != user_id and r['to'] != user_id
            ]
            self._save_memory()
            return True
        return False
    
    # ===== إدارة العقد =====
    def create_node(self, node_id: str, node_type: str, properties: Dict):
        """إنشاء عقدة جديدة"""
        self.memory['nodes'][node_id] = {
            'type': node_type,
            'properties': properties,
            'created_at': datetime.now().isoformat()
        }
        self._save_memory()
    
    def get_node(self, node_id: str) -> Optional[Dict]:
        """استرجاع عقدة"""
        return self.memory['nodes'].get(node_id)
    
    def update_node(self, node_id: str, properties: Dict):
        """تحديث عقدة"""
        if node_id in self.memory['nodes']:
            self.memory['nodes'][node_id]['properties'].update(properties)
            self.memory['nodes'][node_id]['updated_at'] = datetime.now().isoformat()
            self._save_memory()
            return True
        return False
    
    def delete_node(self, node_id: str) -> bool:
        """حذف عقدة"""
        if node_id in self.memory['nodes']:
            del self.memory['nodes'][node_id]
            # حذف العلاقات المرتبطة
            self.memory['relations'] = [
                r for r in self.memory['relations'] 
                if r['from'] != node_id and r['to'] != node_id
            ]
            self._save_memory()
            return True
        return False
    
    # ===== إدارة العلاقات =====
    def add_relation(self, from_id: str, to_id: str, relation_type: str, 
                    properties: Dict = None):
        """إضافة علاقة بين عقدتين"""
        relation = {
            'from': from_id,
            'to': to_id,
            'type': relation_type,
            'properties': properties or {},
            'created_at': datetime.now().isoformat()
        }
        self.memory['relations'].append(relation)
        self._save_memory()
    
    def get_relations(self, node_id: str, relation_type: str = None) -> List[Dict]:
        """استرجاع علاقات عقدة"""
        relations = [
            r for r in self.memory['relations'] 
            if r['from'] == node_id or r['to'] == node_id
        ]
        if relation_type:
            relations = [r for r in relations if r['type'] == relation_type]
        return relations
    
    def delete_relations(self, from_id: str, to_id: str = None):
        """حذف علاقات"""
        if to_id:
            self.memory['relations'] = [
                r for r in self.memory['relations'] 
                if not (r['from'] == from_id and r['to'] == to_id)
            ]
        else:
            self.memory['relations'] = [
                r for r in self.memory['relations'] if r['from'] != from_id
            ]
        self._save_memory()
    
    # ===== البحث والاستعلام =====
    def search(self, query: str) -> List[Dict]:
        """البحث في الذاكرة"""
        results = []
        query = query.lower()
        
        # البحث في المستخدمين
        for user_id, user_data in self.memory['users'].items():
            profile = user_data.get('profile', {})
            if query in user_id.lower():
                results.append({'type': 'user', 'id': user_id, 'data': user_data})
            elif query in str(profile).lower():
                results.append({'type': 'user', 'id': user_id, 'data': user_data})
        
        # البحث في العقد
        for node_id, node_data in self.memory['nodes'].items():
            if query in node_id.lower():
                results.append({'type': 'node', 'id': node_id, 'data': node_data})
            elif query in str(node_data.get('properties', {})).lower():
                results.append({'type': 'node', 'id': node_id, 'data': node_data})
        
        return results
    
    def get_user_values(self, user_id: str) -> List[Dict]:
        """الحصول على قيم المستخدم"""
        profile = self.get_profile(user_id)
        return profile.get('values', []) if profile else []
    
    def get_user_fears(self, user_id: str) -> List[Dict]:
        """الحصول على مخاوف المستخدم"""
        profile = self.get_profile(user_id)
        return profile.get('fears', []) if profile else []
    
    def get_user_goals(self, user_id: str) -> List[Dict]:
        """الحصول على أهداف المستخدم"""
        profile = self.get_profile(user_id)
        return profile.get('goals', []) if profile else []
    
    # ===== إحصائيات =====
    def get_stats(self) -> Dict:
        """الحصول على إحصائيات الذاكرة"""
        return {
            'total_users': len(self.memory['users']),
            'total_nodes': len(self.memory['nodes']),
            'total_relations': len(self.memory['relations']),
            'memory_size': len(json.dumps(self.memory))
        }
    
    def clear(self):
        """مسح الذاكرة بالكامل"""
        self.memory = {'users': {}, 'relations': [], 'nodes': {}}
        self._save_memory()