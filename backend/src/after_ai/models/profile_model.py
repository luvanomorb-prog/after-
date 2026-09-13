"""
AFTER AI - models/profile_model.py
نموذج تحليل الملف الشخصي
"""

import re
from typing import List, Dict, Any
from collections import Counter

class ProfileModel:
    """نموذج تحليل الشخصية والملف الشخصي"""
    
    def __init__(self):
        # قوائم الكلمات المفتاحية للقيم
        self.value_keywords = {
            'الاستقلالية': ['استقلال', 'حرية', 'قراري', 'اختياري', 'ذاتي'],
            'العائلة': ['عائلة', 'أهل', 'أولاد', 'زوج', 'أم', 'أب', 'أسرة'],
            'الإنجاز': ['نجاح', 'إنجاز', 'هدف', 'تحقيق', 'طموح', 'تفوق'],
            'الأمان': ['أمان', 'استقرار', 'حماية', 'اطمئنان', 'سلام'],
            'المعرفة': ['علم', 'تعلم', 'معرفة', 'ثقافة', 'فهم', 'وعي'],
            'العدالة': ['عدل', 'إنصاف', 'حق', 'مساواة', 'إنصاف'],
            'الإبداع': ['إبداع', 'ابتكار', 'جديد', 'مختلف', 'إلهام'],
            'الروحانية': ['روح', 'إيمان', 'صلاة', 'تأمل', 'سكينة', 'يقين'],
            'الصداقة': ['صداقة', 'أصدقاء', 'رفاق', 'صحبة', 'وفاء'],
            'الصحة': ['صحة', 'رياضة', 'جسم', 'نفسية', 'علاج']
        }
        
        # قوائم الكلمات المفتاحية للمخاوف
        self.fear_keywords = {
            'الفشل': ['فشل', 'خسارة', 'إخفاق', 'ندم', 'تراجع'],
            'الوحدة': ['وحدة', 'عزلة', 'انفراد', 'فرد', 'بمفردي'],
            'المرض': ['مرض', 'ألم', 'صحة', 'ضعف', 'تعب'],
            'الموت': ['موت', 'نهاية', 'رحيل', 'فقدان', 'فراق'],
            'الرفض': ['رفض', 'استبعاد', 'تجاهل', 'إهمال', 'نبذ'],
            'الخيانة': ['خيانة', 'غدر', 'كذب', 'خداع', 'خيانة']
        }
        
        # أنماط استخراج الأهداف
        self.goal_patterns = [
            r'(أريد|اريد|أسعى|أطمح|أخطط|أنوي)\s*(?:إلى|ل)?\s*(?:أن)?\s*(.+?)(?:\.|$|،)',
            r'(هدفي|الهدف)\s*(.+?)(?:\.|$|،)',
            r'(أتمنى|اتمنى)\s*(?:أن)?\s*(.+?)(?:\.|$|،)',
            r'(سأعمل|سوف أعمل)\s*(?:على)?\s*(.+?)(?:\.|$|،)'
        ]
        
        # أنماط استخراج التجارب
        self.experience_patterns = [
            r'(تجربة|موقف|حدث)\s*(.+?)(?:\.|$|،)',
            r'(عندما|لما)\s*(.+?)(?:\.|$|،)',
            r'(غيرت|غير|غيّر)\s*(.+?)(?:\.|$|،)',
            r'(تعلمت|اكتشفت)\s*(.+?)(?:\.|$|،)'
        ]
    
    def analyze(self, answers: List[Dict]) -> Dict:
        """
        تحليل الإجابات واستخراج الملف الشخصي
        
        Args:
            answers: قائمة بالإجابات
        
        Returns:
            Dict: الملف الشخصي
        """
        # دمج جميع النصوص
        all_text = " ".join([a.get('answer', '') for a in answers])
        
        # استخراج المعلومات
        values = self._extract_values(all_text)
        fears = self._extract_fears(all_text)
        goals = self._extract_goals(answers)
        personality = self._analyze_personality(answers)
        habits = self._extract_habits(answers)
        experiences = self._extract_experiences(answers)
        
        # استخراج سمات إضافية
        life_philosophy = self._extract_philosophy(answers)
        
        return {
            'values': values,
            'fears': fears,
            'goals': goals,
            'personality': personality,
            'habits': habits,
            'experiences': experiences,
            'life_philosophy': life_philosophy,
            'summary': self._generate_summary(values, fears, goals, personality),
            'traits': self._extract_traits(answers)
        }
    
    def _extract_values(self, text: str) -> List[Dict]:
        """استخراج القيم من النص"""
        values = []
        for value, keywords in self.value_keywords.items():
            score = 0
            matched_keywords = []
            for keyword in keywords:
                if keyword in text:
                    count = text.lower().count(keyword.lower())
                    score += min(count, 3)  # حد أقصى 3 تكرارات
                    matched_keywords.append(keyword)
            
            if score > 0:
                values.append({
                    'name': value,
                    'keywords': matched_keywords,
                    'importance': min(1.0, score / 5),
                    'confidence': min(1.0, 0.5 + (score / 10))
                })
        
        # ترتيب حسب الأهمية
        values.sort(key=lambda x: x['importance'], reverse=True)
        return values[:6]
    
    def _extract_fears(self, text: str) -> List[Dict]:
        """استخراج المخاوف من النص"""
        fears = []
        for fear, keywords in self.fear_keywords.items():
            score = 0
            matched_keywords = []
            for keyword in keywords:
                if keyword in text:
                    count = text.lower().count(keyword.lower())
                    score += min(count, 3)
                    matched_keywords.append(keyword)
            
            if score > 0:
                fears.append({
                    'name': fear,
                    'keywords': matched_keywords,
                    'intensity': min(1.0, score / 4),
                    'confidence': min(1.0, 0.5 + (score / 10))
                })
        
        fears.sort(key=lambda x: x['intensity'], reverse=True)
        return fears[:4]
    
    def _extract_goals(self, answers: List[Dict]) -> List[Dict]:
        """استخراج الأهداف من الإجابات"""
        goals = []
        
        for answer in answers:
            text = answer.get('answer', '')
            question = answer.get('question', '')
            
            for pattern in self.goal_patterns:
                matches = re.findall(pattern, text, re.IGNORECASE | re.UNICODE)
                for match in matches:
                    # استخراج النص الفعلي للهدف
                    if isinstance(match, tuple):
                        goal_text = match[-1].strip()
                    else:
                        goal_text = match.strip()
                    
                    if len(goal_text) > 10:
                        goals.append({
                            'description': goal_text,
                            'category': self._categorize_goal(goal_text),
                            'source_question': question,
                            'confidence': 0.7
                        })
        
        # إزالة التكرارات
        unique_goals = []
        seen = set()
        for goal in goals:
            if goal['description'] not in seen:
                seen.add(goal['description'])
                unique_goals.append(goal)
        
        return unique_goals[:6]
    
    def _analyze_personality(self, answers: List[Dict]) -> Dict:
        """تحليل الشخصية (Big Five traits)"""
        all_text = " ".join([a.get('answer', '') for a in answers])
        
        traits = {
            'openness': self._calculate_trait(all_text, 
                ['جديد', 'مختلف', 'اكتشاف', 'فضول', 'استكشاف', 'تغيير', 'تطوير']),
            'conscientiousness': self._calculate_trait(all_text, 
                ['تنظيم', 'خطة', 'ترتيب', 'انضباط', 'التزام', 'مواعيد', 'مسؤولية']),
            'extraversion': self._calculate_trait(all_text, 
                ['أصدقاء', 'اجتماعي', 'ناس', 'لقاء', 'حديث', 'تواصل', 'مجموعة']),
            'agreeableness': self._calculate_trait(all_text, 
                ['مساعدة', 'تعاون', 'عطاء', 'تفاهم', 'لطف', 'تسامح', 'صداقة']),
            'neuroticism': self._calculate_trait(all_text, 
                ['قلق', 'خوف', 'توتر', 'ضغط', 'حزن', 'انزعاج', 'شعور'])
        }
        
        # تطبيع القيم
        for key in traits:
            traits[key] = min(1.0, max(0.0, traits[key]))
        
        return traits
    
    def _calculate_trait(self, text: str, keywords: List[str]) -> float:
        """حساب قيمة سمة شخصية"""
        score = 0.5  # قيمة افتراضية
        for keyword in keywords:
            if keyword in text:
                count = text.lower().count(keyword.lower())
                score += min(0.15 * count, 0.4)
        return min(1.0, score)
    
    def _extract_habits(self, answers: List[Dict]) -> List[Dict]:
        """استخراج العادات"""
        habits = []
        habit_keywords = ['عادة', 'روتين', 'يومياً', 'أسبوعياً', 'شهرياً', 
                         'دائماً', 'كل يوم', 'كل أسبوع', 'معتاد']
        
        for answer in answers:
            text = answer.get('answer', '')
            for keyword in habit_keywords:
                if keyword in text:
                    # استخراج الجمل التي تحتوي على العادة
                    sentences = re.split('[.،;]', text)
                    for sentence in sentences:
                        if keyword in sentence and len(sentence.strip()) > 10:
                            habits.append({
                                'description': sentence.strip(),
                                'keyword': keyword,
                                'frequency': self._detect_frequency(sentence)
                            })
        
        # إزالة التكرارات
        unique_habits = []
        seen = set()
        for habit in habits:
            if habit['description'] not in seen:
                seen.add(habit['description'])
                unique_habits.append(habit)
        
        return unique_habits[:5]
    
    def _detect_frequency(self, text: str) -> str:
        """كشف تكرار العادة"""
        if 'يوم' in text or 'كل يوم' in text:
            return 'يومي'
        elif 'أسبوع' in text or 'كل أسبوع' in text:
            return 'أسبوعي'
        elif 'شهر' in text or 'كل شهر' in text:
            return 'شهري'
        else:
            return 'غير محدد'
    
    def _extract_experiences(self, answers: List[Dict]) -> List[Dict]:
        """استخراج التجارب المهمة"""
        experiences = []
        
        for answer in answers:
            text = answer.get('answer', '')
            for pattern in self.experience_patterns:
                matches = re.findall(pattern, text, re.IGNORECASE | re.UNICODE)
                for match in matches:
                    if isinstance(match, tuple):
                        exp = match[-1].strip()
                    else:
                        exp = match.strip()
                    
                    if len(exp) > 15:
                        experiences.append({
                            'description': exp,
                            'type': self._categorize_experience(exp),
                            'source_question': answer.get('question', '')
                        })
        
        # إزالة التكرارات والحد من العدد
        unique_exps = []
        seen = set()
        for exp in experiences:
            if exp['description'] not in seen:
                seen.add(exp['description'])
                unique_exps.append(exp)
        
        return unique_exps[:4]
    
    def _categorize_experience(self, text: str) -> str:
        """تصنيف التجربة"""
        categories = {
            'تعليمية': ['تعلم', 'دراسة', 'معرفة', 'جامعة', 'مدرسة'],
            'مهنية': ['عمل', 'وظيفة', 'مهنة', 'شركة', 'مدير'],
            'عائلية': ['عائلة', 'أم', 'أب', 'أخ', 'زوج', 'ولاد'],
            'اجتماعية': ['أصدقاء', 'علاقة', 'مجتمع', 'ناس'],
            'شخصية': ['نفسي', 'شعور', 'تغيير', 'تطور', 'ذات']
        }
        
        for category, keywords in categories.items():
            for keyword in keywords:
                if keyword in text.lower():
                    return category
        return 'عامة'
    
    def _categorize_goal(self, goal_text: str) -> str:
        """تصنيف الهدف"""
        categories = {
            'المهني': ['عمل', 'مهنة', 'وظيفة', 'شركة', 'مدير', 'رئيس', 'ترقية'],
            'التعليمي': ['دراسة', 'تعلم', 'جامعة', 'شهادة', 'معرفة', 'مهارة'],
            'الشخصي': ['تطوير', 'تحسين', 'صحة', 'رياضة', 'نفسي', 'ذات'],
            'العائلي': ['عائلة', 'زوج', 'أولاد', 'زواج', 'بيت', 'أسرة'],
            'المادي': ['مال', 'ثروة', 'استثمار', 'دخل', 'غنى', 'أموال']
        }
        
        for category, keywords in categories.items():
            for keyword in keywords:
                if keyword in goal_text.lower():
                    return category
        return 'عام'
    
    def _extract_philosophy(self, answers: List[Dict]) -> str:
        """استخراج فلسفة الحياة من الإجابات"""
        philosophy_keywords = ['الحياة', 'الوجود', 'معنى', 'هدف', 'غاية', 'رسالة']
        philosophy_texts = []
        
        for answer in answers:
            text = answer.get('answer', '')
            for keyword in philosophy_keywords:
                if keyword in text:
                    # استخراج الجمل التي تحتوي على الكلمة المفتاحية
                    sentences = re.split('[.،;]', text)
                    for sentence in sentences:
                        if keyword in sentence and len(sentence.strip()) > 10:
                            philosophy_texts.append(sentence.strip())
        
        if philosophy_texts:
            return philosophy_texts[0]  # أخذ أول نص فلسفي
        
        # إذا لم يتم العثور على فلسفة واضحة
        values = [v['name'] for v in self._extract_values(" ".join([a.get('answer', '') for a in answers]))[:3]]
        if values:
            return f"الحياة هي رحلة لتحقيق {'، '.join(values)}"
        
        return "الحياة رحلة مستمرة من التعلم والتطور"
    
    def _extract_traits(self, answers: List[Dict]) -> Dict:
        """استخراج سمات إضافية من الإجابات"""
        all_text = " ".join([a.get('answer', '') for a in answers])
        
        return {
            'optimism': self._calculate_trait(all_text, ['متفائل', 'أمل', 'إيجابي', 'جميل', 'سعيد']),
            'introspection': self._calculate_trait(all_text, ['تفكير', 'تأمل', 'داخلي', 'واعي', 'إدراك']),
            'resilience': self._calculate_trait(all_text, ['صبر', 'تحمل', 'قوة', 'إرادة', 'مثابرة']),
            'empathy': self._calculate_trait(all_text, ['فهم', 'مشاعر', 'آخرين', 'تعاطف', 'تأثر'])
        }
    
    def _generate_summary(self, values, fears, goals, personality) -> str:
        """توليد ملخص للشخصية"""
        parts = []
        
        # القيم
        if values:
            value_names = [v['name'] for v in values[:3]]
            parts.append(f"يقدر {', '.join(value_names)}")
        
        # المخاوف
        if fears:
            fear_names = [f['name'] for f in fears[:2]]
            parts.append(f"يتحدى مخاوف مثل {', '.join(fear_names)}")
        
        # الأهداف
        if goals:
            goal_descs = [g['description'][:40] + '...' if len(g['description']) > 40 else g['description'] 
                         for g in goals[:2]]
            parts.append(f"يسعى لـ {', '.join(goal_descs)}")
        
        # الشخصية
        traits = []
        if personality.get('openness', 0) > 0.6:
            traits.append("منفتح على التجارب")
        if personality.get('conscientiousness', 0) > 0.6:
            traits.append("منظم ومجتهد")
        if personality.get('extraversion', 0) > 0.6:
            traits.append("اجتماعي")
        if personality.get('agreeableness', 0) > 0.6:
            traits.append("متعاون ومتفهم")
        if personality.get('neuroticism', 0) < 0.4:
            traits.append("هادئ ومستقر عاطفياً")
        
        if traits:
            parts.append(f"شخصية {'، '.join(traits)}")
        
        return ". ".join(parts) if parts else "شخصية متكاملة تسعى للنمو والتطور"