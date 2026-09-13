# src/onboarding/questions.py - نسخة معدلة بـ 15 سؤالاً
from typing import List, Dict, Any, Optional
from enum import Enum

class QuestionCategory(str, Enum):
    IDENTITY = "identity"
    PERSONALITY = "personality"
    VALUES = "values"
    HABITS = "habits"
    GOALS = "goals"
    FEARS = "fears"
    RELATIONSHIPS = "relationships"
    PHILOSOPHICAL = "philosophical"

class Question:
    """نموذج السؤال مع متابعات تكيفية"""
    def __init__(
        self,
        id: str,
        category: QuestionCategory,
        text_ar: str,
        text_en: str,
        text_darija: Optional[str] = None,
        follow_ups: Optional[List[Dict[str, Any]]] = None,
        is_required: bool = True,
        depth_level: int = 1
    ):
        self.id = id
        self.category = category
        self.text_ar = text_ar
        self.text_en = text_en
        self.text_darija = text_darija or text_ar
        self.follow_ups = follow_ups or []
        self.is_required = is_required
        self.depth_level = depth_level

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "category": self.category.value,
            "text": {
                "ar": self.text_ar,
                "en": self.text_en,
                "darija": self.text_darija
            },
            "follow_ups": self.follow_ups,
            "is_required": self.is_required,
            "depth_level": self.depth_level
        }

# ============================================
# الأسئلة الـ 15 الأساسية
# ============================================

QUESTIONS_15: List[Question] = [
    # 1: الهوية (Identity)
    Question(
        id="q001",
        category=QuestionCategory.IDENTITY,
        text_ar="من أنت؟ صف نفسك في ثلاث جمل فقط، دون ذكر اسمك أو مهنتك.",
        text_en="Who are you? Describe yourself in only three sentences, without mentioning your name or profession.",
        text_darija="شكون نتا؟ وصف راسك فـ ثلاث جمل غير، بلا ما تذكر سميتك ولا خدمتك.",
        follow_ups=[
            {"condition": "length < 20", "question_ar": "هل يمكنك إعطائي صورة أعمق عن شخصيتك؟", "question_en": "Can you give me a deeper picture of your personality?"}
        ]
    ),
    
    # 2: الهوية (Identity) - الطفولة
    Question(
        id="q002",
        category=QuestionCategory.IDENTITY,
        text_ar="كيف تصف طفولتك؟ وما الذكرى التي تشعر أنها شكلتك؟",
        text_en="How would you describe your childhood? What memory do you feel shaped you?",
        text_darija="كيف تصف طفولتك؟ شنو هي الذاكرة اللي كتحس بلي شكلاتك؟"
    ),
    
    # 3: الشخصية (Personality)
    Question(
        id="q003",
        category=QuestionCategory.PERSONALITY,
        text_ar="كيف تتخذ قراراتك المهمة؟ وما الذي يؤثر عليك أكثر: العقل أم القلب أم الحدس؟",
        text_en="How do you make important decisions? What influences you most: logic, emotions, or intuition?",
        text_darija="كيفاش كاتخذ القرارات المهمة ديالك؟ شنو اللي كاتأثر فيك كتر: العقل ولا القلب ولا الحدس؟",
        follow_ups=[
            {"condition": "contains_analyze", "question_ar": "هل تميل إلى التحليل المفرط أم تتخذ القرارات بسرعة؟", "question_en": "Do you tend to over-analyze or make decisions quickly?"}
        ]
    ),
    
    # 4: الشخصية (Personality) - الفشل
    Question(
        id="q004",
        category=QuestionCategory.PERSONALITY,
        text_ar="كيف تتعامل مع الفشل أو النقد؟ هل هو نهاية أم بداية؟",
        text_en="How do you handle failure or criticism? Is it an end or a beginning?",
        text_darija="كيفاش كتتعامل مع الفشل ولا النقد؟ واش هو النهاية ولا البداية؟"
    ),
    
    # 5: الشخصية (Personality) - التخطيط
    Question(
        id="q005",
        category=QuestionCategory.PERSONALITY,
        text_ar="هل أنت شخص يميل إلى التخطيط أم العفوية؟ ولماذا؟",
        text_en="Are you a planner or spontaneous person? And why?",
        text_darija="واش نتي شخص كيميل للتخطيط ولا العفوية؟ وعلاش؟"
    ),
    
    # 6: القيم (Values)
    Question(
        id="q006",
        category=QuestionCategory.VALUES,
        text_ar="ما هي القيم الثلاث الأكثر أهمية في حياتك؟ ولماذا؟",
        text_en="What are the three most important values in your life, and why?",
        text_darija="شنو هوما التلات قيم اللي أهم حاجة فـ حياتك، وعلاش؟"
    ),
    
    # 7: القيم (Values) - ما لن تفعله
    Question(
        id="q007",
        category=QuestionCategory.VALUES,
        text_ar="ما هو الشيء الذي لن تفعله أبداً، مهما كانت الظروف؟",
        text_en="What is something you would never do, no matter the circumstances?",
        text_darija="شنو هو الشي اللي عمرك ما غادي تديرو، حتى لو كانت الظروف شنو؟"
    ),
    
    # 8: العادات (Habits)
    Question(
        id="q008",
        category=QuestionCategory.HABITS,
        text_ar="صف يومك المعتاد من لحظة استيقاظك إلى نومك.",
        text_en="Describe your typical day from the moment you wake up until you sleep.",
        text_darija="وصف نهارك المعتاد من لحظة لفيقان حتى النوم."
    ),
    
    # 9: العادات (Habits) - تغيير العادات
    Question(
        id="q009",
        category=QuestionCategory.HABITS,
        text_ar="ما هي العادة التي تريد التخلص منها؟ وما هي التي تريد اكتسابها؟",
        text_en="What habit do you want to get rid of? And what habit do you want to acquire?",
        text_darija="شنو هي العادة اللي كاتبي تمشّيها؟ وشنو لي كاتبي تكتسبها؟"
    ),
    
    # 10: الأهداف (Goals)
    Question(
        id="q010",
        category=QuestionCategory.GOALS,
        text_ar="ما هو هدفك الأكبر في الحياة؟ ماذا تريد أن تحقق قبل أن ترحل؟",
        text_en="What is your biggest goal in life? What do you want to achieve before you leave?",
        text_darija="شنو هو هدفك الأكبر فـ الحياة؟ شنو كاتبغي تحقق قبل ما تمشي؟"
    ),
    
    # 11: الأهداف (Goals) - لو لن تفشل
    Question(
        id="q011",
        category=QuestionCategory.GOALS,
        text_ar="لو علمت أنك لن تفشل أبداً، ماذا كنت ستفعل؟",
        text_en="If you knew you could never fail, what would you do?",
        text_darija="لو كنت عارف بلي عمرك ما غادي تفشل، شنو كنت غادي تدير؟"
    ),
    
    # 12: المخاوف (Fears)
    Question(
        id="q012",
        category=QuestionCategory.FEARS,
        text_ar="ما هو أكبر خوف لديك في الحياة؟ وكيف تتعامل معه؟",
        text_en="What is your biggest fear in life? And how do you deal with it?",
        text_darija="شنو هو أكبر خوف عندك فـ الحياة؟ وكيفاش كتتعامل معاه؟"
    ),
    
    # 13: المخاوف (Fears) - الندم
    Question(
        id="q013",
        category=QuestionCategory.FEARS,
        text_ar="ما هو الشيء الذي تخشى أن تندم عليه عندما تكبر؟",
        text_en="What do you fear you'll regret when you grow older?",
        text_darija="شنو هو الشي اللي كاتخاف تندم عليه ملي تكبر؟"
    ),
    
    # 14: العلاقات (Relationships)
    Question(
        id="q014",
        category=QuestionCategory.RELATIONSHIPS,
        text_ar="كيف تصف أهم علاقة في حياتك؟ وما الذي تعلمته منها؟",
        text_en="How would you describe the most important relationship in your life? What did you learn from it?",
        text_darija="كيفاش كتصف أهم علاقة فـ حياتك؟ وشنو تعلمتي منها؟"
    ),
    
    # 15: فلسفية (Philosophical)
    Question(
        id="q015",
        category=QuestionCategory.PHILOSOPHICAL,
        text_ar="لو كتبت رسالة لنفسك قبل 10 سنوات، ماذا ستقول؟ وماذا تريد أن تقول لنفسك بعد 10 سنوات؟",
        text_en="If you wrote a letter to yourself 10 years ago, what would you say? And what do you want to say to yourself in 10 years?",
        text_darija="لو كتبت رسالة لراسك قبل 10 سنين، شنو غادي تقول؟ وشنو كاتبغي تقول لراسك من بعد 10 سنين؟"
    ),
]

def get_all_questions() -> List[Dict[str, Any]]:
    """إرجاع جميع الأسئلة كقواميس"""
    return [q.to_dict() for q in QUESTIONS_15]

def get_question_by_id(question_id: str) -> Optional[Dict[str, Any]]:
    """الحصول على سؤال بواسطة المعرف"""
    for q in QUESTIONS_15:
        if q.id == question_id:
            return q.to_dict()
    return None

def get_questions_by_category(category: QuestionCategory) -> List[Dict[str, Any]]:
    """الحصول على الأسئلة حسب الفئة"""
    return [q.to_dict() for q in QUESTIONS_15 if q.category == category]