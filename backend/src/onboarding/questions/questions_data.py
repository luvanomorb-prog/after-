# backend/src/onboarding/questions/questions_data.py

QUESTIONS = [
    {
        "id": 1,
        "category": "الهوية",
        "question": "كيف تصف نفسك في ثلاث كلمات؟ ولماذا اخترت هذه الكلمات تحديداً؟",
        "placeholder": "اكتب وصفك الذاتي...",
        "difficulty": "سهلة"
    },
    {
        "id": 2,
        "category": "الهوية",
        "question": "ما هي اللحظة التي شعرت فيها بأنك على طبيعتك الحقيقية؟ ماذا كنت تفعل؟ ومن كنت مع؟",
        "placeholder": "صف تلك اللحظة...",
        "difficulty": "متوسطة"
    },
    {
        "id": 3,
        "category": "الشخصية",
        "question": "كيف تتخذ قراراتك المهمة؟ وما الذي يؤثر عليك أكثر: العقل أم القلب أم الحدس؟",
        "placeholder": "اكتب إجابتك هنا...",
        "follow_up": "هل سبق أن ندمت على قرار اتخذته؟ ماذا حدث؟",
        "difficulty": "صعبة"
    },
    {
        "id": 4,
        "category": "القيم",
        "question": "ما هي القيم الثلاث الأكثر أهمية في حياتك؟ ولماذا؟",
        "placeholder": "اكتب قيمك...",
        "difficulty": "متوسطة"
    },
    {
        "id": 5,
        "category": "القيم",
        "question": "هل هناك شيء ستضحي من أجله بكل شيء؟ ما هو؟ ولماذا؟",
        "placeholder": "اكتب ما ستضحي من أجله...",
        "difficulty": "صعبة"
    },
    {
        "id": 6,
        "category": "القرارات",
        "question": "ما هو أكبر قرار اتخذته في حياتك حتى الآن؟ كيف اتخذته؟ وهل تندم عليه؟",
        "placeholder": "صف القرار...",
        "follow_up": "كيف تغيرت حياتك بعد هذا القرار؟",
        "difficulty": "صعبة"
    },
    {
        "id": 7,
        "category": "العادات",
        "question": "صف يومك المعتاد من لحظة استيقاظك حتى نومك. ماذا تفعل؟ وكيف تقضي وقتك؟",
        "placeholder": "صف يومك...",
        "difficulty": "متوسطة"
    },
    {
        "id": 8,
        "category": "العادات",
        "question": "ما هي العادة التي تريد تغييرها في نفسك؟ ولماذا؟",
        "placeholder": "اكتب العادة التي تريد تغييرها...",
        "difficulty": "سهلة"
    },
    {
        "id": 9,
        "category": "الأهداف",
        "question": "ما هو حلمك الأكبر في الحياة؟ وكيف تخطط لتحقيقه؟",
        "placeholder": "اكتب حلمك وخطتك...",
        "difficulty": "متوسطة"
    },
    {
        "id": 10,
        "category": "الأهداف",
        "question": "أين ترى نفسك بعد 10 سنوات من الآن؟ صف حياتك في ذلك الوقت.",
        "placeholder": "صف حياتك المستقبلية...",
        "difficulty": "متوسطة"
    },
    {
        "id": 11,
        "category": "المخاوف",
        "question": "ما هو أكبر خوف في حياتك؟ وكيف تتعامل معه؟",
        "placeholder": "اكتب خوفك...",
        "difficulty": "صعبة"
    },
    {
        "id": 12,
        "category": "المخاوف",
        "question": "هل هناك شيء تخشى أن تخسره؟ ما هو؟",
        "placeholder": "اكتب ما تخشى خسارته...",
        "difficulty": "متوسطة"
    },
    {
        "id": 13,
        "category": "العلاقات",
        "question": "صف أهم علاقة في حياتك. كيف تؤثر فيك؟ وما الذي تتعلمه منها؟",
        "placeholder": "صف العلاقة...",
        "difficulty": "متوسطة"
    },
    {
        "id": 14,
        "category": "العلاقات",
        "question": "كيف تتعامل مع الصراعات في علاقاتك؟ هل تواجهها أم تتجنبها؟",
        "placeholder": "اكتب أسلوبك في التعامل مع الصراعات...",
        "difficulty": "متوسطة"
    },
    {
        "id": 15,
        "category": "النظرة للحياة",
        "question": "ما هي فلسفتك في الحياة؟ ما الذي يجعلك تستيقظ كل صباح؟",
        "placeholder": "اكتب فلسفتك في الحياة...",
        "difficulty": "صعبة"
    }
]

# ============================================
# دوال مساعدة للتعامل مع الأسئلة
# ============================================

def get_questions():
    """الحصول على جميع الأسئلة"""
    return QUESTIONS

def get_question_by_id(question_id: int):
    """الحصول على سؤال بواسطة ID"""
    for q in QUESTIONS:
        if q["id"] == question_id:
            return q
    return None

def get_questions_by_category(category: str):
    """الحصول على الأسئلة حسب الفئة"""
    return [q for q in QUESTIONS if q["category"] == category]

def get_questions_by_difficulty(difficulty: str):
    """الحصول على الأسئلة حسب الصعوبة"""
    return [q for q in QUESTIONS if q.get("difficulty") == difficulty]

def get_question_ids():
    """الحصول على جميع IDs الأسئلة"""
    return [q["id"] for q in QUESTIONS]

def get_total_questions():
    """الحصول على عدد الأسئلة"""
    return len(QUESTIONS)

def get_categories():
    """الحصول على جميع الفئات"""
    categories = set()
    for q in QUESTIONS:
        categories.add(q["category"])
    return list(categories)