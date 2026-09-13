"""
AFTER AI - models/future_self_model.py
نموذج محاكاة الذات المستقبلية
"""

import random
from typing import Dict, List, Any
from datetime import datetime

class FutureSelfModel:
    """نموذج الذات المستقبلية - توليد الحوار والطقوس"""
    
    def __init__(self):
        # حكم وعبارات الحكمة
        self.wisdom_phrases = {
            'career': [
                "النجاح الحقيقي ليس في الوصول، بل في الرحلة",
                "اختر عملاً تحبه، ولن تعمل يوماً في حياتك",
                "الفرص لا تأتي بالصدفة، بل تُخلق"
            ],
            'relationships': [
                "العلاقات هي الاستثمار الحقيقي في الحياة",
                "الصداقة الحقيقية كنز لا يُقدّر بثمن",
                "الحب ليس نظرة، بل تضحية"
            ],
            'personal': [
                "أتمنى لو كنت أعرف هذا مبكراً",
                "الأهم هو أن تستمتع بالرحلة",
                "لا تخف من الفشل، فهو معلمك الأول",
                "كن صبوراً مع نفسك"
            ],
            'wisdom': [
                "الحكمة تأتي مع التجربة، وليس مع العمر",
                "التواضع هو أساس كل حكمة",
                "اعرف نفسك، تعرف الحياة"
            ]
        }
        
        # نصائح عملية
        self.advice_phrases = [
            "استثمر في علاقاتك، فهي تدوم",
            "تعلم أن تقول لا للأمور غير المهمة",
            "امنح نفسك وقتاً للراحة",
            "لا تؤجل سعادتك إلى الغد",
            "ثق بحدسك أكثر",
            "كن ممتناً لما لديك",
            "عش اللحظة، الحاضر هو كل ما لديك"
        ]
        
        # عبارات الندم الحكيم
        self.regret_phrases = [
            "ندمي الوحيد هو أنني لم أجرؤ أكثر",
            "لو كنت أقلق أقل وأعيش أكثر",
            "كان يجب أن أستمع لحدسي أكثر",
            "أتمنى لو كنت سامحت نفسي أكثر"
        ]
    
    def generate_dialogue(self, profile: Dict, path_type: str) -> Dict:
        """
        توليد حوار مع الذات المستقبلية
        
        Args:
            profile: الملف الشخصي
            path_type: نوع المسار
        
        Returns:
            Dict: الحوار مع الذات المستقبلية
        """
        age_diff = random.randint(10, 25)
        current_age = profile.get('age', 30)
        future_age = current_age + age_diff
        
        # تطور الشخصية مع العمر
        evolved_traits = self._evolve_traits(profile, age_diff)
        
        # اختيار مسار للحوار
        path_names = {
            'current': 'الاستمرارية',
            'optimistic': 'الإنجاز',
            'challenging': 'التحدي',
            'unexpected': 'التحول',
            'chosen': 'الاختيار'
        }
        
        path_name = path_names.get(path_type, 'الاستمرارية')
        
        dialogue = {
            'meta': {
                'future_age': future_age,
                'current_age': current_age,
                'path_type': path_type,
                'path_name': path_name,
                'generated_at': datetime.now().isoformat()
            },
            'future_self': {
                'age': future_age,
                'traits': evolved_traits,
                'wisdom_level': min(1.0, 0.5 + (age_diff / 80)),
                'perspective': self._generate_perspective(profile, age_diff)
            },
            'conversation': self._generate_conversation(profile, path_type, future_age),
            'lessons': self._extract_lessons(profile, path_type),
            'emotional_impact': self._calculate_impact(profile, path_type),
            'reflection_questions': self._generate_reflection_questions(profile)
        }
        
        return dialogue
    
    def generate_return_ritual(self, profile: Dict) -> Dict:
        """
        توليد طقوس العودة
        
        Args:
            profile: الملف الشخصي
        
        Returns:
            Dict: الطقوس والدروس المستخلصة
        """
        # استخلاص الدروس العميقة
        deep_lessons = self._extract_deep_lessons(profile)
        
        # توليد طقوس العودة
        ritual = {
            'meta': {
                'generated_at': datetime.now().isoformat(),
                'user_id': profile.get('id', 'unknown')
            },
            'lessons': deep_lessons,
            'action_steps': self._generate_action_steps(deep_lessons),
            'mantra': self._generate_mantra(deep_lessons, profile),
            'daily_practice': self._generate_daily_practice(profile),
            'weekly_reflection': self._generate_weekly_reflection(profile),
            'monthly_ritual': self._generate_monthly_ritual(profile),
            'commitment': self._generate_commitment(profile)
        }
        
        return ritual
    
    def _evolve_traits(self, profile: Dict, age_diff: int) -> Dict:
        """تطور السمات الشخصية مع العمر"""
        personality = profile.get('personality', {})
        
        # تطور طبيعي مع العمر
        evolution_factor = min(1.0, age_diff / 50)
        
        evolved = {
            'wisdom': min(1.0, (personality.get('openness', 0.5) + 0.2) + (evolution_factor * 0.3)),
            'patience': min(1.0, 0.5 + (evolution_factor * 0.4)),
            'regret': min(1.0, evolution_factor * 0.5),
            'perspective': min(1.0, 0.5 + (evolution_factor * 0.4)),
            'energy': max(0.0, 1.0 - (evolution_factor * 0.4)),
            'gratitude': min(1.0, 0.3 + (evolution_factor * 0.5)),
            'acceptance': min(1.0, 0.3 + (evolution_factor * 0.5))
        }
        
        return evolved
    
    def _generate_perspective(self, profile: Dict, age_diff: int) -> str:
        """توليد منظور مستقبلي للحياة"""
        perspectives = [
            f"بعد {age_diff} سنة، أرى الحياة بشكل مختلف. الأمور التي كنت أقلق بشأنها لم تكن مهمة.",
            f"مع مرور الوقت، فهمت أن الحياة قصيرة جداً لتُعاش في الخوف",
            f"الحكمة التي اكتسبتها علمتني أن كل شيء يمر، والصبر مفتاح السلام",
            f"أصبحت أقدر اللحظات البسيطة أكثر من أي شيء آخر"
        ]
        
        # إضافة لمسة شخصية بناءً على قيم المستخدم
        values = profile.get('values', [])
        if values:
            value_names = [v['name'] for v in values[:2]]
            perspectives.append(f"أدركت أن قيمة {' و '.join(value_names)} هي ما يحدد جودة الحياة")
        
        return random.choice(perspectives)
    
    def _generate_conversation(self, profile: Dict, path_type: str, 
                              future_age: int) -> List[Dict]:
        """توليد محادثة مع الذات المستقبلية"""
        conversation = []
        
        # 1. المقدمة
        intro = random.choice([
            f"مرحباً، أنا أنت في عمر {future_age} سنة. كم أنا سعيد بلقائك!",
            f"ها نحن نلتقي بعد كل هذه السنوات. كم أنت شاب/شابة!",
            f"أهلاً بك في المستقبل. أنا هنا لأشاركك حكمتي."
        ])
        conversation.append({'speaker': 'future_self', 'text': intro})
        
        # 2. أسئلة من الذات الحالية
        questions = self._get_questions_for_path(path_type)
        
        for question in random.sample(questions, min(3, len(questions))):
            conversation.append({
                'speaker': 'present_self', 
                'text': question
            })
            
            # إجابة من الذات المستقبلية
            answer = self._generate_answer(question, profile, path_type)
            conversation.append({
                'speaker': 'future_self',
                'text': answer
            })
        
        # 3. نصيحة خاصة
        special_advice = self._generate_special_advice(profile, path_type)
        conversation.append({
            'speaker': 'future_self',
            'text': special_advice
        })
        
        # 4. الخاتمة
        conclusion = random.choice([
            f"أتمنى لك رحلة جميلة، استمتع بكل لحظة.",
            "تذكر، أنت قوي أكثر مما تظن.",
            "اعتنِ بنفسك، أنا هنا دائماً لك.",
            "ثق بنفسك كما أثق بك الآن."
        ])
        conversation.append({'speaker': 'future_self', 'text': conclusion})
        
        return conversation
    
    def _get_questions_for_path(self, path_type: str) -> List[str]:
        """الحصول على أسئلة حسب نوع المسار"""
        base_questions = [
            "هل حققت أهدافي؟",
            "هل تندم على شيء؟",
            "ما أهم درس تعلمته؟",
            "هل أنت سعيد الآن؟"
        ]
        
        path_questions = {
            'current': [
                "هل كان التزامي بالروتين اليومي مفيداً؟",
                "هل وصلت إلى ما كنت أتمناه؟"
            ],
            'optimistic': [
                "كيف كان شعور تحقيق الأهداف الكبيرة؟",
                "هل التحديات التي واجهتها كانت تستحق؟"
            ],
            'challenging': [
                "كيف تجاوزت الأوقات الصعبة؟",
                "هل كانت هناك لحظة شعرت فيها بالاستسلام؟"
            ],
            'unexpected': [
                "كيف تعاملت مع التحول المفاجئ؟",
                "هل أنت ممتن لما حدث؟"
            ],
            'chosen': [
                "هل كان مساري المختار هو الصحيح؟",
                "ماذا كنت ستفعل بشكل مختلف؟"
            ]
        }
        
        return base_questions + path_questions.get(path_type, [])
    
    def _generate_answer(self, question: str, profile: Dict, path_type: str) -> str:
        """توليد إجابة من الذات المستقبلية"""
        answers = {
            "هل حققت أهدافي؟": [
                f"حققنا بعضها، لكن الأهم كان الرحلة نفسها. {random.choice(self.wisdom_phrases['personal'])}",
                f"نعم، ولكن اكتشفت أن هناك أهدافاً أهم كنت غافلاً عنها. {random.choice(self.wisdom_phrases['wisdom'])}",
                f"بعضها نعم، لكن تعلمت أن الأهداف تتغير مع الزمن. {random.choice(self.wisdom_phrases['personal'])}"
            ],
            "هل تندم على شيء؟": [
                f"{random.choice(self.regret_phrases)}",
                "الندم جزء من الحكمة، لكن لا تدعه يسيطر عليك.",
                f"أندم على خوفي الزائد، لا على ما فعلته. {random.choice(self.advice_phrases)}"
            ],
            "ما أهم درس تعلمته؟": [
                f"{random.choice(self.wisdom_phrases['personal'])}",
                f"{random.choice(self.wisdom_phrases['relationships'])}",
                f"{random.choice(self.wisdom_phrases['wisdom'])}"
            ],
            "هل أنت سعيد الآن؟": [
                "نعم، لأنني تعلمت أن السعادة اختيار، وليست نتيجة.",
                "سعيد بما تعلمته، وممتن لكل تجربة.",
                "السعادة الحقيقية في الرضا، وليس في الحصول على كل شيء."
            ]
        }
        
        default_answers = [
            f"{random.choice(self.wisdom_phrases['personal'])}",
            f"{random.choice(self.advice_phrases)}",
            f"{random.choice(self.wisdom_phrases['wisdom'])}"
        ]
        
        answer = answers.get(question, default_answers)
        return random.choice(answer)
    
    def _generate_special_advice(self, profile: Dict, path_type: str) -> str:
        """توليد نصيحة خاصة للمستخدم"""
        advices = [
            f"لا تنس أن {'، '.join([v['name'] for v in profile.get('values', [])[:2]])} هي قيمتك الحقيقية.",
            f"استثمر وقتك في {'، '.join([g['description'][:30] for g in profile.get('goals', [])[:2]])}",
            "تذكر أن الفشل ليس نهاية الطريق، بل بداية لطريق جديد."
        ]
        
        return random.choice(advices)
    
    def _extract_lessons(self, profile: Dict, path_type: str) -> List[str]:
        """استخلاص الدروس من الحوار"""
        lessons = [
            "الحياة رحلة، وليس وجهة",
            "كن صبوراً مع نفسك ومع الآخرين",
            "استثمر في علاقاتك، فهي تدوم",
            "ثق بحدسك أكثر",
            "لا تخف من الفشل، فهو معلمك الأول"
        ]
        
        # إضافة دروس مخصصة حسب القيم
        for value in profile.get('values', [])[:2]:
            lessons.append(f"عش وفق قيمة {value['name']}")
        
        return random.sample(lessons, min(5, len(lessons)))
    
    def _extract_deep_lessons(self, profile: Dict) -> List[Dict]:
        """استخلاص دروس عميقة مع خطوات عملية"""
        lessons = []
        values = profile.get('values', [])
        goals = profile.get('goals', [])
        
        # دروس من القيم
        for value in values[:2]:
            lessons.append({
                'lesson': f"عش وفق قيمة {value['name']}",
                'action': f"مارس {value['name']} في حياتك اليومية",
                'category': 'قيمة',
                'priority': 'عالية'
            })
        
        # دروس من الأهداف
        for goal in goals[:1]:
            desc = goal['description'][:50] + '...' if len(goal['description']) > 50 else goal['description']
            lessons.append({
                'lesson': f"اعمل على تحقيق: {desc}",
                'action': f"خصص وقتاً أسبوعياً للعمل على هذا الهدف",
                'category': 'هدف',
                'priority': 'عالية'
            })
        
        # دروس عامة
        general_lessons = [
            {
                'lesson': 'اعتنِ بصحتك النفسية والجسدية',
                'action': 'مارس التأمل 10 دقائق يومياً',
                'category': 'صحة',
                'priority': 'متوسطة'
            },
            {
                'lesson': 'استثمر في علاقاتك',
                'action': 'تواصل مع شخص عزيز كل أسبوع',
                'category': 'علاقات',
                'priority': 'عالية'
            },
            {
                'lesson': 'تعلم شيئاً جديداً باستمرار',
                'action': 'اقرأ كتاباً شهرياً',
                'category': 'تعلم',
                'priority': 'متوسطة'
            }
        ]
        
        # إضافة دروس عامة حتى يكون لدينا 4-5 دروس
        while len(lessons) < 4:
            lesson = random.choice(general_lessons)
            if lesson not in lessons:
                lessons.append(lesson)
        
        return lessons[:5]
    
    def _generate_action_steps(self, lessons: List[Dict]) -> List[str]:
        """توليد خطوات عملية من الدروس"""
        steps = []
        
        for i, lesson in enumerate(lessons[:4], 1):
            step = f"📍 {i}. {lesson['action']}"
            steps.append(step)
        
        # إضافة خطوة إضافية
        steps.append("📍 5. راجع تقدمك شهرياً وقم بتعديل الخطط")
        
        return steps
    
    def _generate_mantra(self, lessons: List[Dict], profile: Dict) -> str:
        """توليد تعويذة شخصية"""
        if lessons:
            main_lesson = lessons[0]['lesson']
            values = profile.get('values', [])
            if values:
                main_value = values[0]['name']
                return f"أنا أعيش بوعي، وقيمتي {main_value}، ودريتي {main_lesson[:30]}"
        
        return "أنا أتطور وأتعلم كل يوم، وأصنع مستقبلي بوعي"
    
    def _generate_daily_practice(self, profile: Dict) -> str:
        """توليد ممارسة يومية"""
        practices = [
            "خصص 10 دقائق يومياً للتأمل والتفكر",
            "اكتب ثلاثة أشياء أنت ممتن لها كل صباح",
            "اقرأ صفحة من كتاب تلهمك",
            "مارس تمريناً بسيطاً للتنفس العميق",
            "قف أمام المرآة وقل لنفسك كلمة تشجيع"
        ]
        
        # تخصيص الممارسة بناءً على قيم المستخدم
        values = profile.get('values', [])
        if values:
            if 'الروحانية' in [v['name'] for v in values]:
                practices.append("خصص وقتاً للصلاة أو التأمل الروحي")
            if 'الصحة' in [v['name'] for v in values]:
                practices.append("مارس رياضة خفيفة لمدة 20 دقيقة")
        
        return random.choice(practices)
    
    def _generate_weekly_reflection(self, profile: Dict) -> str:
        """توليد تمرين تفكير أسبوعي"""
        reflections = [
            "راجع أسبوعك واسأل نفسك: هل أنا على الطريق الصحيح؟",
            "ما هي المواقف التي جعلتني سعيداً هذا الأسبوع؟",
            "ما هي الدروس التي تعلمتها هذا الأسبوع؟",
            "هل تصرفت وفق قيمي هذا الأسبوع؟",
            "ما هو الشيء الوحيد الذي سأفعله بشكل مختلف الأسبوع القادم؟"
        ]
        
        return random.choice(reflections)
    
    def _generate_monthly_ritual(self, profile: Dict) -> str:
        """توليد طقس شهري"""
        rituals = [
            "خصص يوماً في الشهر لمراجعة أهدافك وتعديلها",
            "اكتب رسالة لنفسك المستقبلية بعد عام",
            "قم بجولة تأملية في الطبيعة",
            "راجع علاقاتك واستثمر في الأهم منها",
            "طبق ما تعلمته في الشهر الماضي"
        ]
        
        return random.choice(rituals)
    
    def _generate_commitment(self, profile: Dict) -> str:
        """توليد تعهد شخصي"""
        commitments = [
            "أتعهد بأن أعيش وفق قيمي كل يوم",
            "أتعهد بأن أكون صبوراً مع نفسي ومع الآخرين",
            "أتعهد بأن أستثمر في صحتي وعلاقاتي",
            "أتعهد بأن أتعلم من كل تجربة تمر بي"
        ]
        
        return random.choice(commitments)
    
    def _calculate_impact(self, profile: Dict, path_type: str) -> Dict:
        """حساب الأثر العاطفي للمحادثة"""
        impact = {
            'emotional_connection': random.uniform(0.6, 0.9),
            'clarity': random.uniform(0.5, 0.8),
            'motivation': random.uniform(0.6, 0.9),
            'peace': random.uniform(0.5, 0.8)
        }
        
        # تخصيص الأثر حسب نوع المسار
        if path_type == 'optimistic':
            impact['motivation'] = min(1.0, impact['motivation'] + 0.2)
            impact['clarity'] = min(1.0, impact['clarity'] + 0.2)
        elif path_type == 'challenging':
            impact['peace'] = min(1.0, impact['peace'] + 0.2)
            impact['emotional_connection'] = min(1.0, impact['emotional_connection'] + 0.2)
        elif path_type == 'unexpected':
            impact['clarity'] = min(1.0, impact['clarity'] + 0.3)
        
        return impact
    
    def _generate_reflection_questions(self, profile: Dict) -> List[str]:
        """توليد أسئلة للتأمل"""
        questions = [
            "ما هي القيمة التي تريد أن تعيش وفقها أكثر؟",
            "ما هو الخوف الذي تريد التغلب عليه؟",
            "ما هو الهدف الذي يلهمك حقاً؟",
            "كيف تريد أن تتذكر حياتك بعد 20 سنة؟",
            "ما هي العلاقة التي تريد تطويرها؟"
        ]
        
        # إضافة أسئلة مخصصة
        if profile.get('fears'):
            questions.append(f"كيف ستواجه خوفك من {profile['fears'][0]['name']}؟")
        
        if profile.get('goals'):
            goal_desc = profile['goals'][0]['description'][:40]
            questions.append(f"ما هي الخطوة الأولى لتحقيق هدفك: {goal_desc}؟")
        
        return questions[:5]