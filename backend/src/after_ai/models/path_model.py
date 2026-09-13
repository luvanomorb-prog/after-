"""
AFTER AI - models/path_model.py
نموذج توليد المسارات المستقبلية
"""

import random
from typing import Dict, List, Any
from datetime import datetime

class PathModel:
    """نموذج توليد المسارات المستقبلية"""
    
    def __init__(self):
        self.categories = {
            'career': ['ترقية', 'تغيير وظيفة', 'بدء مشروع', 'تطوير مهني', 'شهادة جديدة'],
            'relationships': ['زواج', 'صداقة جديدة', 'تطوير علاقة', 'انفصال', 'لم شمل'],
            'personal': ['تطوير ذات', 'سفر', 'تعلم مهارة', 'هواية جديدة', 'تغيير نمط حياة'],
            'health': ['رياضة', 'نظام غذائي', 'صحة نفسية', 'علاج', 'استرخاء'],
            'spiritual': ['تأمل', 'روحانية', 'إيمان', 'سلام داخلي', 'يقظة']
        }
        
        self.event_probabilities = {
            'career': 0.7,
            'relationships': 0.6,
            'personal': 0.8,
            'health': 0.5,
            'spiritual': 0.4
        }
    
    def generate(self, profile: Dict) -> Dict:
        """
        توليد 5 مسارات مستقبلية
        
        Args:
            profile: الملف الشخصي للمستخدم
        
        Returns:
            Dict: المسارات الخمسة
        """
        # الحصول على عمر المستخدم للتوقعات
        age = profile.get('age', 30)
        
        return {
            'current': self._generate_current_path(profile, age),
            'optimistic': self._generate_optimistic_path(profile, age),
            'challenging': self._generate_challenging_path(profile, age),
            'unexpected': self._generate_unexpected_path(profile, age),
            'chosen': self._generate_chosen_path(profile, age),
            'metadata': {
                'generated_at': datetime.now().isoformat(),
                'age': age,
                'profile_summary': profile.get('summary', '')
            }
        }
    
    def _generate_current_path(self, profile: Dict, age: int) -> Dict:
        """المسار الحالي - استمرار النمط"""
        timeline = self._create_timeline(age)
        total_events = 0
        
        for year in timeline:
            # أحداث مهنية كل 2-3 سنوات
            if year['year'] % random.randint(2, 3) == 0:
                event = self._generate_event('career', intensity=0.3)
                if event:
                    year['events'].append(event)
                    total_events += 1
            
            # أحداث شخصية كل 3-4 سنوات
            if year['year'] % random.randint(3, 4) == 0:
                event = self._generate_event('personal', intensity=0.4)
                if event:
                    year['events'].append(event)
                    total_events += 1
            
            # تحديث الحالة العاطفية
            year['emotional_state'] = self._calculate_emotion(
                year['year'], 
                complexity='low'
            )
        
        return {
            'id': 'current',
            'name': 'مسار الاستمرارية',
            'description': 'استمرار النمط الحالي مع تطور طبيعي تدريجي',
            'timeline': timeline,
            'total_events': total_events,
            'probability': 0.5,
            'key_events': self._extract_key_events(timeline),
            'impact_score': self._calculate_impact(timeline, 'low')
        }
    
    def _generate_optimistic_path(self, profile: Dict, age: int) -> Dict:
        """المسار المتفائل - تحقيق الأهداف"""
        timeline = self._create_timeline(age)
        total_events = 0
        
        # استخراج أهداف المستخدم لتوجيه المسار
        goals = profile.get('goals', [])
        
        for year in timeline:
            # السنوات الأولى: تركيز على التطوير
            if year['year'] <= 3:
                events = [
                    "بدء خطة تطوير شخصية",
                    "اكتساب مهارات جديدة",
                    "بناء شبكة علاقات قوية"
                ]
                year['events'].extend(random.sample(events, 2))
                total_events += 2
                
            # السنوات المتوسطة: تحقيق الإنجازات
            elif year['year'] <= 7:
                events = [
                    "تحقيق أهداف مهنية مهمة",
                    "بناء علاقات قوية ومستدامة",
                    "تحسن كبير في الصحة والرفاهية"
                ]
                year['events'].extend(random.sample(events, 2))
                total_events += 2
                
                # إضافة أهداف المستخدم
                if goals and year['year'] % 2 == 0:
                    goal = random.choice(goals)
                    year['events'].append(f"تحقيق هدف: {goal['description'][:50]}...")
                    total_events += 1
                    
            # السنوات الأخيرة: الاستقرار والإنجاز
            else:
                events = [
                    "استقرار وتحقيق التوازن في الحياة",
                    "حصاد الإنجازات والاستمتاع بالنتائج",
                    "نقل الخبرات للآخرين"
                ]
                year['events'].extend(random.sample(events, 2))
                total_events += 2
            
            # تحديث الحالة العاطفية
            year['emotional_state'] = self._calculate_emotion(
                year['year'], 
                complexity='high'
            )
        
        return {
            'id': 'optimistic',
            'name': 'مسار الإنجاز',
            'description': 'تحقيق الأهداف والتغلب على التحديات بنجاح',
            'timeline': timeline,
            'total_events': total_events,
            'probability': 0.3,
            'key_events': self._extract_key_events(timeline),
            'impact_score': self._calculate_impact(timeline, 'high'),
            'success_factors': self._identify_success_factors(profile)
        }
    
    def _generate_challenging_path(self, profile: Dict, age: int) -> Dict:
        """المسار الصعب - استمرار التحديات"""
        timeline = self._create_timeline(age)
        total_events = 0
        
        # استخراج مخاوف المستخدم
        fears = profile.get('fears', [])
        
        for year in timeline:
            # السنوات الأولى: تحديات متزايدة
            if year['year'] <= 3:
                events = [
                    "مواجهة تحديات غير متوقعة",
                    "ضغوطات مالية أو عاطفية",
                    "تحديات في العلاقات"
                ]
                year['events'].extend(random.sample(events, 2))
                total_events += 2
                
                # إضافة مخاوف المستخدم
                if fears and year['year'] % 2 == 0:
                    fear = random.choice(fears)
                    year['events'].append(f"مواجهة خوف: {fear['name']}")
                    total_events += 1
                    
            # السنوات المتوسطة: استمرار الصعوبات
            elif year['year'] <= 7:
                events = [
                    "تحديات صحية أو مهنية",
                    "فترة صعبة في العلاقات",
                    "ضغوط نفسية"
                ]
                year['events'].extend(random.sample(events, 2))
                total_events += 2
                
            # السنوات الأخيرة: بداية التعافي
            else:
                events = [
                    "بداية التحسن التدريجي",
                    "تعلم الدروس من التجارب",
                    "إعادة بناء الحياة"
                ]
                year['events'].extend(random.sample(events, 2))
                total_events += 2
            
            # تحديث الحالة العاطفية
            year['emotional_state'] = self._calculate_emotion(
                year['year'], 
                complexity='challenging'
            )
        
        return {
            'id': 'challenging',
            'name': 'مسار التحدي',
            'description': 'مواجهة الصعوبات والتحديات المستمرة',
            'timeline': timeline,
            'total_events': total_events,
            'probability': 0.2,
            'key_events': self._extract_key_events(timeline),
            'impact_score': self._calculate_impact(timeline, 'medium'),
            'coping_strategies': self._generate_coping_strategies(profile)
        }
    
    def _generate_unexpected_path(self, profile: Dict, age: int) -> Dict:
        """المسار غير المتوقع - تغيرات مفاجئة"""
        timeline = self._create_timeline(age)
        total_events = 0
        turning_point = random.randint(3, 7)
        
        for year in timeline:
            # فترة ما قبل التحول
            if year['year'] < turning_point:
                year['events'].append("حياة مستقرة روتينية")
                total_events += 1
                
            # نقطة التحول
            elif year['year'] == turning_point:
                turning_events = [
                    "🔄 تحول مفاجئ في مسار الحياة!",
                    f"فرصة غير متوقعة تغير كل شيء في السنة {year['year']}",
                    random.choice([
                        "تغيير جذري في المسار المهني",
                        "لقاء يغير النظرة للحياة",
                        "فرصة استثنائية تتطلب تغيير الخطط",
                        "حدث مفاجئ يعيد تشكيل الأولويات"
                    ])
                ]
                year['events'].extend(turning_events)
                total_events += 3
                
            # فترة ما بعد التحول
            else:
                post_events = [
                    "بناء حياة جديدة على أسس مختلفة",
                    "استكشاف آفاق جديدة",
                    "تطوير منظور جديد للحياة"
                ]
                year['events'].extend(random.sample(post_events, 2))
                total_events += 2
            
            # تحديث الحالة العاطفية
            year['emotional_state'] = self._calculate_emotion(
                year['year'], 
                complexity='unexpected',
                turning_point=turning_point
            )
        
        return {
            'id': 'unexpected',
            'name': 'مسار التحول',
            'description': 'تغيرات مفاجئة وكبيرة تغير مسار الحياة',
            'timeline': timeline,
            'total_events': total_events,
            'probability': 0.1,
            'key_events': self._extract_key_events(timeline),
            'impact_score': self._calculate_impact(timeline, 'high'),
            'turning_point': turning_point
        }
    
    def _generate_chosen_path(self, profile: Dict, age: int) -> Dict:
        """المسار المختار - تصميم المستخدم"""
        return {
            'id': 'chosen',
            'name': 'مسارك المختار',
            'description': 'مسار تصممه بنفسك وفق قيمك وأهدافك',
            'timeline': [],
            'total_events': 0,
            'probability': 0.0,
            'is_customizable': True,
            'suggestions': self._generate_suggestions(profile),
            'impact_score': 0.0
        }
    
    def _create_timeline(self, age: int, years: int = 10) -> List[Dict]:
        """إنشاء خط زمني"""
        timeline = []
        for i in range(1, years + 1):
            timeline.append({
                'year': i,
                'age': age + i,
                'events': [],
                'emotional_state': {}
            })
        return timeline
    
    def _generate_event(self, category: str, intensity: float = 0.5) -> str:
        """توليد حدث عشوائي"""
        if random.random() > self.event_probabilities.get(category, 0.5):
            return None
        
        events = self.categories.get(category, [])
        if not events:
            return None
        
        event = random.choice(events)
        
        # إضافة شدة للحدث
        if intensity > 0.7:
            prefixes = ['تطور كبير في', 'تحول مهم في', 'إنجاز مميز في']
            return f"{random.choice(prefixes)} {event}"
        elif intensity > 0.3:
            prefixes = ['تطور في', 'تحسن في', 'تغيير في']
            return f"{random.choice(prefixes)} {event}"
        else:
            return f"{event} تدريجي"
    
    def _calculate_emotion(self, year: int, complexity: str = 'low', 
                          turning_point: int = None) -> Dict:
        """حساب الحالة العاطفية"""
        emotions = {
            'happiness': 0.5,
            'anxiety': 0.3,
            'satisfaction': 0.5,
            'hope': 0.5,
            'stress': 0.3,
            'peace': 0.4
        }
        
        if complexity == 'high':
            emotions['happiness'] = min(1.0, emotions['happiness'] + 0.3)
            emotions['hope'] = min(1.0, emotions['hope'] + 0.3)
            emotions['satisfaction'] = min(1.0, emotions['satisfaction'] + 0.3)
            emotions['anxiety'] = max(0.0, emotions['anxiety'] - 0.1)
            emotions['stress'] = max(0.0, emotions['stress'] - 0.1)
            
        elif complexity == 'challenging':
            emotions['happiness'] = max(0.0, emotions['happiness'] - 0.2)
            emotions['anxiety'] = min(1.0, emotions['anxiety'] + 0.3)
            emotions['stress'] = min(1.0, emotions['stress'] + 0.3)
            emotions['hope'] = max(0.0, emotions['hope'] - 0.1)
            emotions['peace'] = max(0.0, emotions['peace'] - 0.2)
            
        elif complexity == 'unexpected':
            if year < turning_point:
                emotions['peace'] = min(1.0, emotions['peace'] + 0.2)
            elif year == turning_point:
                emotions['anxiety'] = min(1.0, emotions['anxiety'] + 0.4)
                emotions['hope'] = min(1.0, emotions['hope'] + 0.2)
            else:
                emotions['happiness'] = min(1.0, emotions['happiness'] + 0.3)
                emotions['peace'] = min(1.0, emotions['peace'] + 0.3)
                emotions['satisfaction'] = min(1.0, emotions['satisfaction'] + 0.3)
        
        # تأثير السنة
        if year > 8:
            emotions['peace'] = min(1.0, emotions['peace'] + 0.2)
            emotions['satisfaction'] = min(1.0, emotions['satisfaction'] + 0.2)
        
        # تطبيع القيم
        for key in emotions:
            emotions[key] = min(1.0, max(0.0, emotions[key]))
        
        return emotions
    
    def _extract_key_events(self, timeline: List[Dict]) -> List[Dict]:
        """استخراج الأحداث الرئيسية"""
        return [{'year': y['year'], 'events': y['events']} 
                for y in timeline if y['events']]
    
    def _calculate_impact(self, timeline: List[Dict], level: str) -> float:
        """حساب تأثير المسار"""
        total_events = sum(len(y['events']) for y in timeline)
        
        if level == 'high':
            return min(1.0, total_events / 15)
        elif level == 'medium':
            return min(1.0, total_events / 20)
        else:
            return min(1.0, total_events / 25)
    
    def _identify_success_factors(self, profile: Dict) -> List[str]:
        """تحديد عوامل النجاح المحتملة"""
        factors = []
        values = profile.get('values', [])
        
        for value in values:
            if value['name'] == 'الاستقلالية':
                factors.append("القدرة على اتخاذ قرارات مستقلة")
            elif value['name'] == 'الإنجاز':
                factors.append("الدافع العالي لتحقيق الأهداف")
            elif value['name'] == 'العائلة':
                factors.append("الدعم العائلي القوي")
            elif value['name'] == 'المعرفة':
                factors.append("التعلم المستمر والتطوير")
            elif value['name'] == 'الصداقة':
                factors.append("شبكة دعم اجتماعي قوية")
            elif value['name'] == 'الصحة':
                factors.append("الاهتمام بالصحة والرفاهية")
        
        if not factors:
            factors = [
                "المرونة والقدرة على التكيف",
                "العزيمة والمثابرة",
                "التفكير الإيجابي"
            ]
        
        return factors[:4]
    
    def _generate_coping_strategies(self, profile: Dict) -> List[str]:
        """توليد استراتيجيات للتعامل مع التحديات"""
        strategies = [
            "ممارسة التأمل والوعي الذاتي",
            "طلب الدعم من الأصدقاء والعائلة",
            "الحفاظ على نمط حياة صحي",
            "تحديد أهداف صغيرة قابلة للتحقيق"
        ]
        
        # إضافة استراتيجيات مخصصة بناءً على قيم المستخدم
        values = profile.get('values', [])
        for value in values[:2]:
            if value['name'] == 'الروحانية':
                strategies.append("تعزيز الممارسات الروحية")
            elif value['name'] == 'العائلة':
                strategies.append("اللجوء إلى دعم العائلة")
            elif value['name'] == 'المعرفة':
                strategies.append("التعلم كوسيلة للتعامل مع التحديات")
        
        return strategies[:5]
    
    def _generate_suggestions(self, profile: Dict) -> List[str]:
        """توليد اقتراحات للمسار المختار"""
        suggestions = []
        
        # اقتراحات بناءً على القيم
        for value in profile.get('values', [])[:3]:
            suggestions.append(f"ركّز على تعزيز قيمة {value['name']} في حياتك")
        
        # اقتراحات بناءً على الأهداف
        for goal in profile.get('goals', [])[:2]:
            desc = goal['description'][:50] + '...' if len(goal['description']) > 50 else goal['description']
            suggestions.append(f"اعمل على تحقيق هدفك: {desc}")
        
        # اقتراحات عامة
        suggestions.extend([
            "حدد أولوياتك بوضوح",
            "استثمر في علاقاتك",
            "تعلم مهارة جديدة سنوياً",
            "خصص وقتاً للراحة والاسترخاء"
        ])
        
        return suggestions[:6]