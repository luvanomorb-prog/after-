# src/onboarding/cultural_context.py
from typing import Dict, Any, List, Optional
from enum import Enum

class CulturalAspect(str, Enum):
    LANGUAGE = "language"
    TRADITIONS = "traditions"
    SOCIAL = "social"
    VALUES = "values"
    BELIEFS = "beliefs"
    FAMILY = "family"
    EDUCATION = "education"
    WORK = "work"

class CulturalContext:
    """محرك السياق الثقافي - يفهم خلفية المستخدم الثقافية"""
    
    def __init__(self):
        self.cultural_profiles = {}
        self.active_profile = None
    
    def initialize_profile(self, user_id: str) -> Dict[str, Any]:
        """إنشاء ملف ثقافي جديد للمستخدم"""
        profile = {
            "user_id": user_id,
            "countries": [],
            "languages": [],
            "religion": None,
            "traditions": [],
            "social_norms": {},
            "family_importance": "medium",  # low, medium, high
            "education_level": None,
            "work_culture": {},
            "cultural_aspects": {}
        }
        self.cultural_profiles[user_id] = profile
        self.active_profile = user_id
        return profile
    
    def update_from_answers(self, user_id: str, answers: Dict[str, Any]):
        """تحديث الملف الثقافي من إجابات المستخدم"""
        if user_id not in self.cultural_profiles:
            self.initialize_profile(user_id)
        
        profile = self.cultural_profiles[user_id]
        
        # استخراج المعلومات الثقافية من الإجابات
        for q_id, answer in answers.items():
            text = answer.get("text", "").lower()
            
            # كشف البلد
            countries = self._extract_countries(text)
            if countries:
                profile["countries"].extend(countries)
                profile["countries"] = list(set(profile["countries"]))
            
            # كشف اللغة
            languages = self._extract_languages(text)
            if languages:
                profile["languages"].extend(languages)
                profile["languages"] = list(set(profile["languages"]))
            
            # أهمية العائلة
            family_keywords = ["عائلة", "family", "أهل", "parents", "أم", "أب", "أخ", "أخت", "بيت"]
            if any(k in text for k in family_keywords):
                profile["family_importance"] = "high"
            
            # التقاليد
            tradition_keywords = ["عادة", "tradition", "تقاليد", "مناسبة", "عيد", "مهرجان"]
            for keyword in tradition_keywords:
                if keyword in text:
                    profile["traditions"].append(keyword)
            profile["traditions"] = list(set(profile["traditions"]))
        
        # تحديد الجوانب الثقافية الأساسية
        profile["cultural_aspects"] = self._identify_aspects(profile)
        
        self.cultural_profiles[user_id] = profile
    
    def _extract_countries(self, text: str) -> List[str]:
        """استخراج أسماء البلدان من النص"""
        countries = {
            "ar": ["مصر", "المغرب", "الجزائر", "تونس", "ليبيا", "السعودية", "الإمارات", "قطر", "الكويت", "لبنان", "سوريا", "العراق", "الأردن", "فلسطين", "اليمن", "عمان", "البحرين"],
            "en": ["egypt", "morocco", "algeria", "tunisia", "libya", "saudi", "uae", "qatar", "kuwait", "lebanon", "syria", "iraq", "jordan", "palestine", "yemen", "oman", "bahrain"]
        }
        
        found = []
        text_lower = text.lower()
        
        for lang, country_list in countries.items():
            for country in country_list:
                if country in text_lower:
                    found.append(country)
        
        return found
    
    def _extract_languages(self, text: str) -> List[str]:
        """استخراج اللغات من النص"""
        languages = {
            "ar": ["العربية", "عربي", "الدارجة", "المغربية", "الفرنسية", "الإنجليزية"],
            "en": ["arabic", "darija", "moroccan", "french", "english"]
        }
        
        found = []
        text_lower = text.lower()
        
        for lang, lang_list in languages.items():
            for language in lang_list:
                if language in text_lower:
                    found.append(language)
        
        return found
    
    def _identify_aspects(self, profile: Dict[str, Any]) -> Dict[str, Any]:
        """تحديد الجوانب الثقافية الأساسية"""
        aspects = {
            CulturalAspect.LANGUAGE.value: {
                "primary": profile["languages"][0] if profile["languages"] else "arabic",
                "others": profile["languages"][1:] if len(profile["languages"]) > 1 else []
            },
            CulturalAspect.FAMILY.value: {
                "importance": profile["family_importance"]
            },
            CulturalAspect.TRADITIONS.value: {
                "observed": len(profile["traditions"]) > 0,
                "list": profile["traditions"]
            },
            CulturalAspect.VALUES.value: {
                "collectivism": True if profile["family_importance"] == "high" else False
            }
        }
        
        return aspects
    
    def get_cultural_profile(self, user_id: str) -> Optional[Dict[str, Any]]:
        """الحصول على الملف الثقافي للمستخدم"""
        return self.cultural_profiles.get(user_id)
    
    def get_cultural_context_for_question(self, user_id: str, question: Dict[str, Any]) -> Dict[str, Any]:
        """الحصول على السياق الثقافي لسؤال معين"""
        profile = self.get_cultural_profile(user_id)
        if not profile:
            return {}
        
        return {
            "language_adaptation": self._adapt_language(profile, question),
            "cultural_sensitivity": self._apply_sensitivity(profile, question)
        }
    
    def _adapt_language(self, profile: Dict[str, Any], question: Dict[str, Any]) -> str:
        """تكييف لغة السؤال حسب المستخدم"""
        primary_lang = profile["languages"][0] if profile["languages"] else "ar"
        
        # اختيار النص المناسب
        if primary_lang in ["darija", "ar"]:
            return question.get("text_ar", question.get("text_en", ""))
        else:
            return question.get("text_en", question.get("text_ar", ""))
    
    def _apply_sensitivity(self, profile: Dict[str, Any], question: Dict[str, Any]) -> Dict[str, Any]:
        """تطبيق الحساسية الثقافية"""
        return {
            "avoid_topics": [],
            "prefer_direct": False,
            "formal_level": "medium"  # low, medium, high
        }