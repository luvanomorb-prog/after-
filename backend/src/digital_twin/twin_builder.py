# backend/src/digital_twin/twin_builder.py
"""
بناء النسخة الرقمية المتكاملة
"""

from typing import Dict, List, Any, Optional
from datetime import datetime
import logging
import sys
import os

# ✅ إضافة المسار الصحيح
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.digital_twin import DigitalTwin, TwinStatus, PersonalityTrait

logger = logging.getLogger(__name__)

class TwinBuilder:
    """بناء النسخة الرقمية من إجابات المستخدم"""
    
    def __init__(self):
        self.required_fields = [
            "identity", "personality", "values", "goals", 
            "fears", "habits", "relationships", "history"
        ]
    
    def build_from_answers(self, user_id: str, answers: List[Dict[str, Any]]) -> DigitalTwin:
        """بناء النسخة الرقمية من إجابات المستخدم"""
        
        twin = DigitalTwin(user_id)
        
        # معالجة كل إجابة
        for answer in answers:
            question_id = answer.get('question_id', '')
            text = answer.get('answer', '')
            
            self._process_answer(twin, question_id, text)
        
        # حساب نسبة الاكتمال
        twin.calculate_completeness()
        
        # توليد الملخص
        twin.generate_summary()
        
        logger.info(f"✅ Digital twin built for user: {user_id} with {len(answers)} answers")
        logger.info(f"📊 Completeness score: {twin.completeness_score:.2%}")
        
        return twin
    
    def _process_answer(self, twin: DigitalTwin, question_id: str, text: str):
        """معالجة إجابة محددة"""
        
        # q001: من أنت؟
        if question_id == "q001":
            twin.identity['name'] = self._extract_name(text)
            twin.identity['age'] = self._extract_age(text)
        
        # q002: طفولتك
        elif question_id == "q002":
            twin.history['childhood'] = text[:500]
        
        # q003: كيف تتخذ القرارات؟
        elif question_id == "q003":
            self._extract_decision_style(twin, text)
        
        # q004: كيف تتعامل مع الفشل؟
        elif question_id == "q004":
            self._extract_failure_response(twin, text)
        
        # q005: تخطيط أم عفوية؟
        elif question_id == "q005":
            self._extract_planning_style(twin, text)
        
        # q006: القيم الثلاث
        elif question_id == "q006":
            self._extract_values(twin, text)
        
        # q007: ما لن تفعله أبداً
        elif question_id == "q007":
            twin.principles.append(text[:200])
        
        # q008: يومك المعتاد
        elif question_id == "q008":
            twin.habits['daily_routine'] = text[:300]
        
        # q009: العادات التي تريد تغييرها
        elif question_id == "q009":
            self._extract_habits(twin, text)
        
        # q010: هدفك الأكبر
        elif question_id == "q010":
            twin.goals['long_term'] = text[:200]
            self._extract_goals(twin, text)
        
        # q011: لو لن تفشل
        elif question_id == "q011":
            twin.goals['life_purpose'] = text[:200]
        
        # q012: أكبر خوف
        elif question_id == "q012":
            self._extract_fears(twin, text)
        
        # q013: ما تخشى أن تندم عليه
        elif question_id == "q013":
            twin.fears.append(f"الندم: {text[:150]}")
        
        # q014: أهم علاقة
        elif question_id == "q014":
            self._extract_relationships(twin, text)
        
        # q015: رسالة لنفسك
        elif question_id == "q015":
            self._extract_wisdom(twin, text)
    
    def _extract_name(self, text: str) -> str:
        """استخراج الاسم من النص"""
        if 'اسمي' in text:
            parts = text.split('اسمي')
            if len(parts) > 1:
                name = parts[1].split()[0] if parts[1] else ''
                if name and len(name) > 1:
                    return name
        return "مستخدم"
    
    def _extract_age(self, text: str) -> int:
        """استخراج العمر من النص"""
        import re
        patterns = [r'عمري\s*(\d+)', r'أنا\s*(\d+)\s*سنة', r'(\d+)\s*سنة']
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                age = int(match.group(1))
                if 10 <= age <= 100:
                    return age
        return 0
    
    def _extract_decision_style(self, twin: DigitalTwin, text: str):
        """استخراج أسلوب اتخاذ القرار"""
        if 'عقل' in text or 'منطق' in text:
            twin.personality[PersonalityTrait.DECISION_STYLE.value] = "analytical"
        elif 'قلب' in text or 'عاطفة' in text:
            twin.personality[PersonalityTrait.DECISION_STYLE.value] = "emotional"
        elif 'حدس' in text:
            twin.personality[PersonalityTrait.DECISION_STYLE.value] = "intuitive"
        else:
            twin.personality[PersonalityTrait.DECISION_STYLE.value] = "balanced"
    
    def _extract_failure_response(self, twin: DigitalTwin, text: str):
        """استخراج طريقة التعامل مع الفشل"""
        if 'تعلم' in text or 'درس' in text:
            twin.personality[PersonalityTrait.NEUROTICISM.value] = max(0.3, twin.personality[PersonalityTrait.NEUROTICISM.value] - 0.1)
        if 'نهاية' in text:
            twin.personality[PersonalityTrait.NEUROTICISM.value] = min(0.8, twin.personality[PersonalityTrait.NEUROTICISM.value] + 0.1)
    
    def _extract_planning_style(self, twin: DigitalTwin, text: str):
        """استخراج أسلوب التخطيط"""
        if 'تخطيط' in text or 'خطط' in text:
            twin.personality[PersonalityTrait.CONSCIENTIOUSNESS.value] = min(0.9, twin.personality[PersonalityTrait.CONSCIENTIOUSNESS.value] + 0.2)
        elif 'عفوية' in text or 'ارتجال' in text:
            twin.personality[PersonalityTrait.OPENNESS.value] = min(0.9, twin.personality[PersonalityTrait.OPENNESS.value] + 0.2)
    
    def _extract_values(self, twin: DigitalTwin, text: str):
        """استخراج القيم من النص"""
        value_keywords = {
            'الاستقلالية': ['استقلال', 'حرية', 'قراري', 'اختياري'],
            'العائلة': ['عائلة', 'أهل', 'أولاد', 'زوج', 'أم', 'أب'],
            'الإنجاز': ['نجاح', 'إنجاز', 'هدف', 'تحقيق', 'طموح'],
            'الأمان': ['أمان', 'استقرار', 'حماية', 'اطمئنان'],
            'المعرفة': ['علم', 'تعلم', 'معرفة', 'ثقافة', 'فهم'],
            'العدالة': ['عدل', 'إنصاف', 'حق', 'مساواة'],
            'الإبداع': ['إبداع', 'ابتكار', 'جديد', 'مختلف'],
            'الروحانية': ['روح', 'إيمان', 'صلاة', 'تأمل', 'سكينة']
        }
        
        for value, keywords in value_keywords.items():
            for keyword in keywords:
                if keyword in text:
                    twin.values.append(value)
                    break
        
        twin.values = list(set(twin.values))[:5]
    
    def _extract_habits(self, twin: DigitalTwin, text: str):
        """استخراج العادات"""
        if 'نوم' in text:
            twin.habits['sleep_pattern'] = text[:100]
        if 'رياضة' in text or 'تمرين' in text:
            twin.habits['exercise'] = text[:100]
        if 'قراءة' in text:
            twin.habits['reading'] = text[:100]
    
    def _extract_goals(self, twin: DigitalTwin, text: str):
        """استخراج الأهداف"""
        if 'قصير' in text or 'قريب' in text:
            twin.goals['short_term'].append(text[:100])
        if 'طويل' in text or 'بعيد' in text:
            twin.goals['long_term'] = text[:200]
    
    def _extract_fears(self, twin: DigitalTwin, text: str):
        """استخراج المخاوف"""
        fear_keywords = ['خوف', 'أخاف', 'خائفة', 'خائف', 'خشي', 'قلق']
        for keyword in fear_keywords:
            if keyword in text:
                parts = text.split(keyword)
                if len(parts) > 1:
                    fear_text = parts[1].split('.')[0].strip()
                    if len(fear_text) > 5:
                        twin.fears.append(f"{keyword}: {fear_text[:100]}")
                        break
    
    def _extract_relationships(self, twin: DigitalTwin, text: str):
        """استخراج العلاقات"""
        if 'عائلة' in text or 'أهل' in text:
            twin.relationships['family'].append(text[:150])
        if 'صديق' in text:
            twin.relationships['friends'].append(text[:150])
        if 'شريك' in text or 'حب' in text:
            twin.relationships['romantic'].append(text[:150])
    
    def _extract_wisdom(self, twin: DigitalTwin, text: str):
        """استخراج الحكمة"""
        if 'رسالة' in text:
            twin.beliefs.append(text[:200])