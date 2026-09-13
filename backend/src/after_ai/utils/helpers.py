"""
AFTER AI - utils/helpers.py
وظائف وأدوات مساعدة
"""

import json
import os
import re
from typing import Dict, List, Any, Optional
from datetime import datetime

def save_json(data: Any, filepath: str, indent: int = 2):
    """
    حفظ بيانات بصيغة JSON
    
    Args:
        data: البيانات المراد حفظها
        filepath: مسار الملف
        indent: مستوى التنسيق
    """
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=indent)

def load_json(filepath: str) -> Dict:
    """
    تحميل بيانات من JSON
    
    Args:
        filepath: مسار الملف
    
    Returns:
        Dict: البيانات المحملة
    """
    if os.path.exists(filepath):
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}

def format_date(timestamp: str = None) -> str:
    """
    تنسيق التاريخ
    
    Args:
        timestamp: الطابع الزمني (اختياري)
    
    Returns:
        str: التاريخ المنسق
    """
    if timestamp:
        try:
            dt = datetime.fromisoformat(timestamp)
            return dt.strftime("%Y-%m-%d %H:%M:%S")
        except:
            pass
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def clean_text(text: str) -> str:
    """
    تنظيف النص من المسافات والفواصل الزائدة
    
    Args:
        text: النص المراد تنظيفه
    
    Returns:
        str: النص المنظف
    """
    if not text:
        return ""
    # إزالة المسافات الزائدة
    text = re.sub(r'\s+', ' ', text)
    # إزالة المسافات قبل علامات الترقيم
    text = re.sub(r'\s+([،;:.])', r'\1', text)
    return text.strip()

def extract_keywords(text: str, min_length: int = 3) -> List[str]:
    """
    استخراج الكلمات المفتاحية من النص
    
    Args:
        text: النص
        min_length: الحد الأدنى لطول الكلمة
    
    Returns:
        List[str]: قائمة الكلمات المفتاحية
    """
    # تنظيف النص
    text = clean_text(text)
    # تقسيم إلى كلمات
    words = re.findall(r'[\w\u0600-\u06FF]+', text)
    # تصفية الكلمات
    keywords = [w for w in words if len(w) >= min_length and not w.isdigit()]
    return keywords

def calculate_similarity(text1: str, text2: str) -> float:
    """
    حساب التشابه بين نصين (بسيط)
    
    Args:
        text1: النص الأول
        text2: النص الثاني
    
    Returns:
        float: نسبة التشابه (0-1)
    """
    words1 = set(extract_keywords(text1))
    words2 = set(extract_keywords(text2))
    
    if not words1 or not words2:
        return 0.0
    
    intersection = words1.intersection(words2)
    union = words1.union(words2)
    
    return len(intersection) / len(union) if union else 0.0

def chunk_text(text: str, chunk_size: int = 500) -> List[str]:
    """
    تقسيم النص إلى أجزاء
    
    Args:
        text: النص
        chunk_size: حجم الجزء
    
    Returns:
        List[str]: قائمة الأجزاء
    """
    words = text.split()
    chunks = []
    current_chunk = []
    current_length = 0
    
    for word in words:
        current_length += len(word) + 1
        if current_length > chunk_size:
            chunks.append(' '.join(current_chunk))
            current_chunk = [word]
            current_length = len(word) + 1
        else:
            current_chunk.append(word)
    
    if current_chunk:
        chunks.append(' '.join(current_chunk))
    
    return chunks

def generate_id(prefix: str = "") -> str:
    """
    توليد معرف فريد
    
    Args:
        prefix: بادئة المعرف
    
    Returns:
        str: المعرف الفريد
    """
    import hashlib
    import time
    import random
    
    timestamp = str(time.time())
    random_str = str(random.random())
    combined = timestamp + random_str
    hash_id = hashlib.md5(combined.encode()).hexdigest()[:12]
    
    return f"{prefix}_{hash_id}" if prefix else hash_id

def is_valid_email(email: str) -> bool:
    """
    التحقق من صحة البريد الإلكتروني
    
    Args:
        email: البريد الإلكتروني
    
    Returns:
        bool: صحيح إذا كان البريد صحيحاً
    """
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))

def is_valid_phone(phone: str) -> bool:
    """
    التحقق من صحة رقم الهاتف
    
    Args:
        phone: رقم الهاتف
    
    Returns:
        bool: صحيح إذا كان الرقم صحيحاً
    """
    # يدعم أرقام عربية وإنجليزية
    pattern = r'^[\+]?[\d\u0660-\u0669]{8,15}$'
    return bool(re.match(pattern, phone))

def merge_dicts(dict1: Dict, dict2: Dict, deep: bool = True) -> Dict:
    """
    دمج قاموسين
    
    Args:
        dict1: القاموس الأول
        dict2: القاموس الثاني
        deep: دمج عميق
    
    Returns:
        Dict: القاموس المدمج
    """
    result = dict1.copy()
    
    for key, value in dict2.items():
        if deep and key in result and isinstance(result[key], dict) and isinstance(value, dict):
            result[key] = merge_dicts(result[key], value, deep)
        else:
            result[key] = value
    
    return result

def safe_get(data: Dict, keys: List[str], default: Any = None) -> Any:
    """
    الحصول على قيمة من قاموس متداخل بأمان
    
    Args:
        data: القاموس
        keys: قائمة المفاتيح
        default: القيمة الافتراضية
    
    Returns:
        Any: القيمة أو القيمة الافتراضية
    """
    current = data
    for key in keys:
        if isinstance(current, dict) and key in current:
            current = current[key]
        else:
            return default
    return current

def truncate_text(text: str, max_length: int = 100, suffix: str = "..."):
    """
    تقصير النص
    
    Args:
        text: النص
        max_length: الطول الأقصى
        suffix: اللاحقة
    
    Returns:
        str: النص المختصر
    """
    if len(text) <= max_length:
        return text
    return text[:max_length] + suffix

def get_age_from_birthdate(birthdate: str) -> int:
    """
    حساب العمر من تاريخ الميلاد
    
    Args:
        birthdate: تاريخ الميلاد (YYYY-MM-DD)
    
    Returns:
        int: العمر
    """
    try:
        birth = datetime.strptime(birthdate, "%Y-%m-%d")
        today = datetime.now()
        age = today.year - birth.year
        if today.month < birth.month or (today.month == birth.month and today.day < birth.day):
            age -= 1
        return age
    except:
        return 0

# ===== وحدة التصدير =====
__all__ = [
    'save_json',
    'load_json',
    'format_date',
    'clean_text',
    'extract_keywords',
    'calculate_similarity',
    'chunk_text',
    'generate_id',
    'is_valid_email',
    'is_valid_phone',
    'merge_dicts',
    'safe_get',
    'truncate_text',
    'get_age_from_birthdate'
]