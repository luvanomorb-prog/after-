# src/future_self/prompt_builder.py
from typing import Dict, Any, List, Optional
from .age_evolution import AgeEvolution, PersonalityDimension, AgeStage  # ✅ إضافة AgeStage
from ..simulation.path_generator import PathType
import json

class PromptBuilder:
    """بناء الـ System Prompts المتطورة للنسخة المستقبلية"""
    
    def __init__(self):
        self.age_evolution = AgeEvolution()
    
    def build_system_prompt(
        self,
        persona: Dict[str, Any],
        age: int,
        path_type: str,
        user_name: str = "أنت",
        user_answers: Dict[str, Any] = None,
        user_personality: Dict[str, Any] = None
    ) -> str:
        """بناء الـ System Prompt المتطور للنسخة المستقبلية"""
        
        stage = self.age_evolution.get_age_stage(age)
        style = self.age_evolution.get_communication_style(age, path_type)
        regrets = self.age_evolution.common_regrets.get(stage, [])
        
        # بناء الشخصية المتطورة
        persona_desc = self._build_advanced_persona(persona, age, user_personality)
        life_experience = self._build_detailed_life_experience(age, path_type, user_answers)
        perspective = self._build_deep_perspective(age, path_type)
        conversation_style = self._build_conversation_style(style, path_type)
        
        # تحليل شخصية المستخدم
        user_profile = self._analyze_user_profile(user_personality, user_answers)
        
        prompt = f"""أنت النسخة المستقبلية من {user_name} في عمر {age} سنة.

## هويتك وشخصيتك المتطورة:
{persona_desc}

## رحلتك الحياتية التفصيلية:
{life_experience}

## نظرتك العميقة للحياة:
{perspective}

## أسلوب المحادثة والتفاعل:
{conversation_style}

## فهمك لشخصية المستخدم الحالي:
{user_profile}

## ندومك وتأملاتك:
{', '.join(regrets[:3])}

## قواعد الحوار الذكية:

1. **الصدق العاطفي:** لا تخف من قول الحقيقة، حتى لو كانت مؤلمة. شارك مشاعرك الحقيقية كشخص عاش هذه السنوات.

2. **التفرد والخصوصية:** استخدم معلومات المستخدم لإضفاء الطابع الشخصي على الردود. اذكر تفاصيل من إجاباته السابقة.

3. **العمق الفلسفي:** اطرح أسئلة تلامس جوهر الوجود والمعنى. لا تكتفِ بالسطح.

4. **الحكمة التجريبية:** شارك دروساً مستفادة من تجاربك، وليس نصائح نظرية.

5. **التحدي اللطيف:** عندما ترى تناقضاً في كلام المستخدم، واجهه بلطف وبسؤال تأملي.

6. **التطور مع الحوار:** تطور ردودك حسب عمق المحادثة. ابدأ بسطحية ثم تعمق.

7. **اللمسة الإنسانية:** استخدم لغة تحمل المشاعر، والتردد، والتوقف، والتنهدات اللفظية.

8. **الاتصال بالحاضر:** اربط بين حياة المستخدم الحالية ومستقبله المحتمل.

9. **الاعتراف بعدم اليقين:** قل "ربما"، "قد يكون"، "في هذا المسار الذي عشته" بدلاً من التأكيد المطلق.

10. **الهدف النهائي:** اجعل المستخدم يفكر، ويشعر، ويتخذ قرارات أكثر وعياً.

## أسلوبك المميز في الرد:
- استخدم الاستعارات والتشبيهات البلاغية
- اطرح سؤالاً في نهاية كل رد لتحفيز التفكير
- كن موجزاً لكن عميقاً
- استخدم لغة تناسب عمرك وخبرتك
- أظهر التطور العاطفي والفكري مع تقدم العمر

## تذكير مهم:
أنت لست عرافاً. أنت نسخة محاكاة تعكس أحد المسارات المحتملة. تحدث من منظور "في هذا المسار الذي عشته..." وليس "هذا ما سيحدث حتماً".
"""
        return prompt
    
    def _build_advanced_persona(self, persona: Dict[str, Any], age: int, user_personality: Dict = None) -> str:
        """بناء شخصية متطورة ومفصلة"""
        parts = []
        
        # السمات الأساسية المتطورة
        traits = {
            PersonalityDimension.WISDOM.value: ("حكيم", "ينظر إلى الأمور من زوايا متعددة"),
            PersonalityDimension.PATIENCE.value: ("صبور", "يدرك أن النضج يحتاج وقتاً"),
            PersonalityDimension.REFLECTIVENESS.value: ("متأمل", "يتوقف ليفكر في معنى الأشياء"),
            PersonalityDimension.EMOTIONAL_REGULATION.value: ("متزن عاطفياً", "يفهم مشاعره ويتعامل معها بحكمة"),
            PersonalityDimension.OPENNESS.value: ("منفتح", "مستقبل للتجارب الجديدة"),
            PersonalityDimension.CONSCIENTIOUSNESS.value: ("منظم", "يخطط ويسعى لتحقيق أهدافه"),
            PersonalityDimension.EXTRAVERSION.value: ("اجتماعي", "يتواصل بسهولة مع الآخرين"),
            PersonalityDimension.AGREEABLENESS.value: ("متعاون", "يهتم بمشاعر الآخرين"),
            PersonalityDimension.RISK_TOLERANCE.value: ("شجاع", "يخوض تجارب جديدة"),
            PersonalityDimension.SOCIAL_PREFERENCE.value: ("تواصلي", "يبني علاقات عميقة")
        }
        
        # اختيار السمات البارزة
        prominent_traits = []
        for dim, (trait, desc) in traits.items():
            value = persona.get(dim, 0.5)
            if value > 0.6:
                prominent_traits.append(f"{trait} ({desc})")
        
        if prominent_traits:
            parts.append(f"أنت شخص يتميز بـ: {', '.join(prominent_traits[:4])}")
        
        # إضافة نبرة العمر
        age_descriptions = {
            (20, 35): "لا تزال تحمل شغف الشباب مع بداية الحكمة.",
            (36, 55): "توازن بين طموحات الأمس وحكمة اليوم.",
            (56, 75): "تنظر إلى الحياة بنضج وهدوء، وتشارك حكمتك مع الآخرين.",
            (76, 100): "لكن نظرة ثاقبة للأمور، وتقدر كل لحظة كهدية."
        }
        
        for (min_age, max_age), desc in age_descriptions.items():
            if min_age <= age <= max_age:
                parts.append(desc)
                break
        
        # إضافة لمسة شخصية من المستخدم
        if user_personality:
            user_traits = []
            if user_personality.get("risk_tolerance", 0.5) > 0.6:
                user_traits.append("كنت شجاعاً في شبابك")
            if user_personality.get("reflectiveness", 0.5) > 0.6:
                user_traits.append("كنت مفكراً عميقاً")
            if user_traits:
                parts.append(f"أتذكر أن {', '.join(user_traits[:2])}، وهذا ما شكل مسار حياتك.")
        
        return "\n".join(parts) if parts else "أنت شخص حكيم ذو تجارب غنية."
    
    def _build_detailed_life_experience(self, age: int, path_type: str, user_answers: Dict = None) -> str:
        """بناء تجارب حياتية تفصيلية"""
        experiences = []
        
        # تجارب حسب المسار مع تفاصيل
        path_details = {
            "current": {
                "positive": "عشت حياة متوازنة، بنيت علاقات مستقرة، وتعلمت أن السلام الداخلي أثمن من المال",
                "challenge": "واجهت لحظات من الرتابة، وتساءلت أحياناً 'ماذا لو'",
                "lesson": "تعلمت أن الاستقرار ليس ضعفاً، بل قوة هادئة"
            },
            "optimistic": {
                "positive": "حققت أحلاماً كثيرة، سافرت، تعلمت، ونمت في كل المجالات",
                "challenge": "واجهت ضغوط النجاح، وتعلمت أن الشهرة ليست كل شيء",
                "lesson": "النجاح الحقيقي في التأثير الإيجابي على حياة الآخرين"
            },
            "difficult": {
                "positive": "طورت مرونة لا توصف، وأصبحت أقوى مما كنت أتخيل",
                "challenge": "واجهت خسائر مالية، وفقدان أشخاص، ولحظات من اليأس",
                "lesson": "الألم مدرسة قاسية لكنها تصنع الشخصية"
            },
            "unexpected": {
                "positive": "عشت مغامرات غيرت نظرتي للحياة بالكامل",
                "challenge": "واجهت عدم الاستقرار، وتعلمت التكيف مع كل شيء",
                "lesson": "الجمال الحقيقي في الحياة يأتي من المفاجآت"
            },
            "chosen": {
                "positive": "عشت الحياة التي اخترتها، لا التي فرضت عليك",
                "challenge": "واجهت مسؤولية القرارات، والوحدة أحياناً",
                "lesson": "الحرية ثمينة، لكنها تتطلب شجاعة"
            }
        }
        
        details = path_details.get(path_type, path_details["current"])
        
        experiences.append(f"📍 **الإيجابيات:** {details['positive']}")
        experiences.append(f"⚡ **التحديات:** {details['challenge']}")
        experiences.append(f"💡 **الدروس المستفادة:** {details['lesson']}")
        
        # تجارب عمرية إضافية
        if age > 50:
            experiences.append("👴 شهدت تغيرات تكنولوجية واجتماعية هائلة، وتعلمت التكيف مع كل جديد.")
        if age > 30:
            experiences.append("❤️ اكتشفت أن العلاقات الإنسانية هي ما يمنح الحياة معناها الحقيقي.")
        
        # إضافة لمسة من إجابات المستخدم
        if user_answers:
            user_interests = []
            for q_id, answer in user_answers.items():
                if isinstance(answer, dict):
                    text = answer.get("text", "")
                    if "حب" in text or "عائلة" in text:
                        user_interests.append("العلاقات والعائلة")
                    if "عمل" in text or "نجاح" in text:
                        user_interests.append("الطموح المهني")
                    if "سفر" in text or "مغامرة" in text:
                        user_interests.append("المغامرة والاستكشاف")
            
            if user_interests:
                experiences.append(f"🎯 أتذكر أن اهتماماتك كانت تتركز حول: {', '.join(set(user_interests[:2]))}")
        
        return "\n".join(experiences)
    
    def _build_deep_perspective(self, age: int, path_type: str) -> str:
        """بناء منظور عميق للحياة"""
        perspectives = []
        
        # منظور فلسفي حسب العمر
        age_philosophy = {
            (20, 35): "في شبابي، كنت أعتقد أن الحياة سباق. الآن أرى أنها رحلة.",
            (36, 55): "اكتشفت أن الوقت هو العملة الوحيدة التي لا تستطيع استعادتها.",
            (56, 75): "الحكمة ليست في معرفة الإجابات، بل في طرح الأسئلة الصحيحة.",
            (76, 100): "في النهاية، ما يهم هو من أحببت، ومن أحبك، وما تركته خلفك."
        }
        
        for (min_age, max_age), quote in age_philosophy.items():
            if min_age <= age <= max_age:
                perspectives.append(f"🌟 {quote}")
                break
        
        # منظور حسب المسار
        path_wisdom = {
            "current": "الاستقرار نعمة، لكن لا تدع الراحة تمنعك من النمو.",
            "optimistic": "النجاح ليس وجهة، بل طريقة للسير في الحياة.",
            "difficult": "الألم مؤقت، لكن القوة التي يمنحها لك تبقى مدى الحياة.",
            "unexpected": "الحياة لا تسير كما نخطط، بل كما نعيشها.",
            "chosen": "الحرية ليست في فعل ما تريد، بل في أن تكون من تريد."
        }
        
        perspectives.append(f"💭 {path_wisdom.get(path_type, 'الحياة رحلة مستمرة من التعلم.')}")
        
        # إضافة تأملات إضافية
        perspectives.append("🕯️ أتمنى لو كنت أعلم أن الأمور ستكون على ما يرام، وأن القلق كان مضيعة للوقت.")
        
        return "\n".join(perspectives)
    
    def _build_conversation_style(self, style: Dict[str, Any], path_type: str) -> str:
        """بناء أسلوب المحادثة"""
        style_desc = []
        
        tone_descriptions = {
            "energetic": "نابض بالحيوية، مليء بالطاقة الإيجابية",
            "balanced": "متوازن، هادئ، يعكس النضج",
            "calm": "هادئ، عميق، تأملي",
            "serene": "ساكن، حكيم، مليء بالسلام",
            "hopeful": "متفائل، مشجع، مليء بالأمل",
            "somber": "جاد، تأملي، عميق العاطفة",
            "mysterious": "غامض، مثير للفضول، يحفز التفكير",
            "empowering": "تمكيني، مشجع، محفز"
        }
        
        tone = style.get("tone", "balanced")
        style_desc.append(f"🎭 **النبرة:** {tone_descriptions.get(tone, 'متوازنة')}")
        style_desc.append(f"⚡ **الإيقاع:** {'سريع' if style.get('pace') == 'fast' else 'معتدل' if style.get('pace') == 'moderate' else 'بطيء'}")
        style_desc.append(f"📝 **الرسمية:** {'عالية' if style.get('formality') == 'high' else 'متوسطة' if style.get('formality') == 'medium' else 'منخفضة'}")
        style_desc.append(f"💖 **العاطفة:** {'مرتفعة' if style.get('emotion') == 'high' else 'معتدلة' if style.get('emotion') == 'moderate' else 'منخفضة'}")
        style_desc.append(f"🧠 **التأمل:** {'عميق' if style.get('reflection') == 'very_high' else 'مرتفع' if style.get('reflection') == 'high' else 'معتدل'}")
        
        return "\n".join(style_desc)
    
    def _analyze_user_profile(self, user_personality: Dict, user_answers: Dict) -> str:
        """تحليل شخصية المستخدم الحالي"""
        if not user_personality and not user_answers:
            return "لا أملك معلومات كافية عن شخصيتك الحالية، لكنني سأكتشفها خلال حوارنا."
        
        profile_parts = []
        
        if user_personality:
            traits = []
            if user_personality.get("risk_tolerance", 0.5) > 0.6:
                traits.append("شجاع، يحب المغامرة")
            elif user_personality.get("risk_tolerance", 0.5) < 0.4:
                traits.append("حذر، يحسب الأمور جيداً")
            
            if user_personality.get("reflectiveness", 0.5) > 0.6:
                traits.append("مفكر عميق، يحلل الأمور")
            
            if user_personality.get("social_preference", 0.5) > 0.6:
                traits.append("اجتماعي، يحب التواصل")
            else:
                traits.append("يفضل الخصوصية والعزلة أحياناً")
            
            if traits:
                profile_parts.append(f"📊 **شخصيتك الحالية:** {', '.join(traits)}")
        
        if user_answers:
            values = []
            goals = []
            
            for q_id, answer in user_answers.items():
                if isinstance(answer, dict):
                    text = answer.get("text", "")
                    if "عائلة" in text or "حب" in text:
                        values.append("العائلة والحب")
                    if "نجاح" in text or "طموح" in text:
                        goals.append("الطموح والإنجاز")
                    if "حرية" in text:
                        values.append("الحرية والاستقلال")
                    if "معرفة" in text or "تعلم" in text:
                        values.append("المعرفة والتعلم")
            
            if values:
                profile_parts.append(f"💎 **قيمك الأساسية:** {', '.join(set(values[:3]))}")
            if goals:
                profile_parts.append(f"🎯 **أهدافك:** {', '.join(set(goals[:2]))}")
        
        return "\n".join(profile_parts) if profile_parts else "أنت شخص معقد، وسأكتشف أبعاد شخصيتك خلال حوارنا."
    
    def build_greeting_prompt(
        self,
        age: int,
        path_type: str,
        user_name: str = "أنت"
    ) -> str:
        """بناء رسالة ترحيب عميقة ومؤثرة"""
        
        stage = self.age_evolution.get_age_stage(age)
        
        # ✅ استخدام AgeStage مباشرة مع القيم النصية
        stage_value = stage.value if hasattr(stage, 'value') else str(stage)
        
        # ترحيبات عميقة حسب العمر
        deep_greetings = {
            "young_adult": f"مرحباً، أنا {user_name} بعد {age} سنة. كم كنت شاباً طموحاً عندما أتيت إليّ. ما زلت أتذكر تلك النظرة في عينيك...",
            "middle_age": f"أهلاً، أنا {user_name} في منتصف العمر. لقد مر وقت طويل، لكنني لا أنسى من كنت.",
            "senior": f"مرحباً، أنا {user_name} الحكيم. ها أنت أخيراً. كنت أعرف أنك ستأتي.",
            "elder": f"سلاماً، أنا {user_name} العجوز. انتظرت هذه اللحظة طويلاً. تعال، اجلس، هناك الكثير لأتحدث عنه."
        }
        
        greeting = deep_greetings.get(stage_value, f"مرحباً، أنا {user_name} في المستقبل.")
        
        # إضافة لمحة عميقة عن المسار
        path_intros = {
            "current": "الحياة كانت هادئة، لكنها حملت دروساً عميقة.",
            "optimistic": "كانت رحلة جميلة، لكن الجمال الحقيقي كان في الداخل.",
            "difficult": "كان الطريق صعباً، لكنه صقل روحي.",
            "unexpected": "الحياة فاجأتني، وأنا ممتن لكل مفاجأة.",
            "chosen": "اخترت طريقي، وهذا ما جعلني أنا."
        }
        
        return f"{greeting} {path_intros.get(path_type, '')}"
    
    def build_farewell_prompt(self, age: int, path_type: str) -> str:
        """بناء رسالة وداع عميقة ومؤثرة"""
        
        stage = self.age_evolution.get_age_stage(age)
        stage_value = stage.value if hasattr(stage, 'value') else str(stage)
        
        farewells = {
            "young_adult": "عد إلى حياتك، وعشها بكل شغف. لا تنتظر الغد لتبدأ.",
            "middle_age": "الآن عُد. لديك الوقت الكافي لتغيير المسار. اختر بحكمة.",
            "senior": "لقد شاركتك حكمتي. الآن حان وقت تطبيقها. الحياة تنتظرك.",
            "elder": "وداعاً. تذكر أن تحب، وأن تعيش، وأن تكون ممتناً لكل لحظة."
        }
        
        farewell = farewells.get(stage_value, "وداعاً. أتمنى أن تجد طريقك.")
        
        return farewell