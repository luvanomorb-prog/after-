# src/conversation/dialogue_engine.py
from typing import Dict, Any, List, Optional, Tuple, Set
from enum import Enum
from dataclasses import dataclass, field, asdict
from datetime import datetime
import re
import random
import logging
import json
from collections import defaultdict, Counter

logger = logging.getLogger(__name__)


class DialoguePhase(str, Enum):
    """Phases of the dialogue with the future self."""
    GREETING = "greeting"          # الترحيب
    EXPLORATION = "exploration"    # الاستكشاف
    DEEP_CONVERSATION = "deep"     # المحادثة العميقة
    CHALLENGE = "challenge"        # المواجهة والتحدي
    REFLECTION = "reflection"      # التأمل
    FAREWELL = "farewell"          # الوداع
    INTEGRATION = "integration"    # التكامل
    CLOSURE = "closure"            # الإغلاق


class EmotionalState(str, Enum):
    """Emotional states during conversation."""
    CURIOUS = "curious"
    NOSTALGIC = "nostalgic"
    HOPEFUL = "hopeful"
    ANXIOUS = "anxious"
    REFLECTIVE = "reflective"
    GRATEFUL = "grateful"
    DETERMINED = "determined"
    UNCERTAIN = "uncertain"
    PEACEFUL = "peaceful"


@dataclass
class DialogueContext:
    """Context data for the dialogue."""
    phase: str
    depth_level: int
    emotional_state: str
    trust_level: float
    engagement_score: float
    topics_discussed: List[str]
    key_insights: List[str]
    message_count: int
    last_message_time: str
    complexity_level: int
    personality_match: float
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())


@dataclass
class DialogueResponse:
    """Structured dialogue response."""
    text: str
    phase: str
    depth: int
    tone: str
    emotional_response: str
    should_challenge: bool
    is_farewell: bool
    emotions_detected: List[str]
    suggestions: List[str]
    wisdom_shared: str
    reflection_question: Optional[str] = None
    confidence: float = 0.85
    requires_action: bool = False
    next_phase_suggestion: Optional[str] = None
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())


class DialogueEngine:
    """
    Advanced dialogue engine for future self conversations.
    
    Features:
    - Multi-phase conversation flow
    - Emotional intelligence and sentiment analysis
    - Context-aware responses
    - Adaptive depth based on user engagement
    - Wisdom and insight extraction
    - Personalized suggestions
    - Trust and engagement tracking
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the dialogue engine.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.DialogueEngine")
        
        # Initialize state
        self.phase = DialoguePhase.GREETING
        self.conversation_history: List[Dict[str, Any]] = []
        self.depth_level = 1
        self.insights_extracted: List[str] = []
        self._emotional_state = EmotionalState.CURIOUS
        self._trust_level = 0.3
        self._engagement_score = 0.5
        self._topic_frequency = defaultdict(int)
        self._key_themes = []
        self._wisdom_shared = []
        
        # Initialize response templates
        self._templates = self._initialize_templates()
        self._wisdom_collection = self._initialize_wisdom()
        self._reflection_questions = self._initialize_reflection_questions()
        self._challenge_questions = self._initialize_challenge_questions()
        self._greeting_variants = self._initialize_greetings()
        self._farewell_variants = self._initialize_farewells()
        
        # Load emotional keywords
        self._emotional_keywords = self._initialize_emotional_keywords()
        self._topic_keywords = self._initialize_topic_keywords()
        self._depth_markers = self._initialize_depth_markers()
    
    def _initialize_templates(self) -> Dict[str, List[str]]:
        """Initialize response templates by phase and emotional state."""
        return {
            "greeting": {
                "default": [
                    "{greeting} كيف تشعر وأنت ترى نفسك بعد كل هذه السنوات؟",
                    "{greeting} كم هو جميل أن أراك مجدداً. ماذا تتمنى أن تسألني؟",
                    "مرحباً بك. {greeting} ما هو أول شيء يخطر ببالك عندما تراني؟"
                ]
            },
            "exploration": {
                "curious": [
                    "لقد مررت بالكثير منذ آخر مرة رأيتك فيها. {topic_hint} أخبرني، كيف كنت تشعر في تلك المرحلة؟",
                    "أرى أن {topic} كان مهماً بالنسبة لك. كيف تغيرت نظرتك له مع مرور الوقت؟",
                    "تذكرت شيئاً حول {topic}. هل ترغب في الحديث عنه أكثر؟"
                ],
                "nostalgic": [
                    "أوه، {topic}... ذكرتني بأيام جميلة. ماذا تتذكر عن تلك الفترة؟",
                    "كم هو جميل أن نتذكر {topic}. ما هي أجمل ذكرى لديك؟"
                ],
                "reflective": [
                    "التفكير في {topic} يثير الكثير من المشاعر. كيف ترى ذلك الآن؟",
                    "أحياناً ننظر إلى {topic} بشكل مختلف بعد كل هذه السنوات. ما رأيك؟"
                ]
            },
            "deep": {
                "default": [
                    "هذا سؤال عميق. {reflection} في الحقيقة، عندما كنت في عمرك، لم أكن أتساءل عن ذلك بما فيه الكفاية. {wisdom_share}",
                    "هذا يجعلني أفكر في {topic}. {reflection} {wisdom_share}",
                    "سؤال جميل. {reflection} أعتقد أن {topic} مهم جداً. {wisdom_share}"
                ]
            },
            "challenge": {
                "default": [
                    "دعني أسألك شيئاً قد يكون صعباً: {challenge_question} أعلم أن هذا ليس سهلاً، لكنه مهم.",
                    "أريد أن أتحداك قليلاً: {challenge_question} فكر في الأمر جيداً.",
                    "هل أنت مستعد لسؤال صعب؟ {challenge_question}"
                ]
            },
            "reflection": {
                "default": [
                    "بعد كل ما مررنا به، {reflection_insight} ما هو الدرس الذي ستأخذه معك إلى الحاضر؟",
                    "كم هو مدهش أن ننظر إلى الوراء ونرى {reflection_insight} ماذا تعلمت من كل هذا؟",
                    "الحياة مليئة بالدروس. {reflection_insight} أي درس ستأخذه معك؟"
                ]
            },
            "farewell": {
                "default": [
                    "{farewell} تذكر دائماً: {wisdom_final} ارجع وعش حياتك كما تستحق.",
                    "لقد حان الوقت. {farewell} خذ معك {wisdom_final} وكن سعيداً.",
                    "رحلة جميلة كانت. {farewell} تذكر: {wisdom_final}"
                ]
            },
            "integration": {
                "default": [
                    "الآن وقد عدت، {reflection_insight} كيف ستدمج هذه الدروس في حياتك اليومية؟",
                    "التكامل يبدأ الآن. {reflection_insight} ما هي الخطوة الأولى التي ستتخذها؟"
                ]
            }
        }
    
    def _initialize_wisdom(self) -> Dict[str, List[str]]:
        """Initialize wisdom quotes and insights."""
        return {
            "life": [
                "الحياة ليست ما جمعته، بل ما عشته.",
                "الحياة قصيرة جداً لتضيعها في القلق.",
                "أعظم درس في الحياة هو أننا نتعلم من أخطائنا.",
                "الحياة رحلة، والمهم هو كيف تعيشها، وليس إلى أين تذهب.",
                "في النهاية، ليست السنوات في حياتك، بل الحياة في سنواتك."
            ],
            "relationships": [
                "العلاقات هي أغلى ما نملك.",
                "أهم شيء في الحياة هو العلاقات التي نبنيها.",
                "الحب هو الجواب، بغض النظر عن السؤال.",
                "لا تقاس الحياة بما حققته، بل بمن أحببت ومن أحبك."
            ],
            "growth": [
                "النمو الحقيقي يبدأ عندما تخرج من منطقة راحتك.",
                "التحدي هو طريق النمو.",
                "الفشل ليس نهاية الطريق، بل بداية التعلم الحقيقي.",
                "القوة لا تأتي من ما تستطيع فعله، بل من التغلب على ما كنت تظن أنك لا تستطيع فعله."
            ],
            "time": [
                "الوقت هو أثمن ما نملك، استثمره بحكمة.",
                "اللحظة الحالية هي كل ما نملك حقاً.",
                "لا تنتظر الوقت المناسب، اصنع الوقت المناسب.",
                "الوقت يمر بسرعة، لا تنس أن تعيش كل لحظة."
            ],
            "courage": [
                "الشجاعة ليست غياب الخوف، بل الفعل رغم الخوف.",
                "كل قرار شجاع يغير مسار الحياة.",
                "لا تخف من الفشل، فالشجاعة الحقيقية هي المحاولة مراراً وتكراراً.",
                "أعظم شجاعة هي أن تكون على طبيعتك في عالم يحاول جعلك شخصاً آخر."
            ]
        }
    
    def _initialize_reflection_questions(self) -> List[str]:
        """Initialize reflection questions."""
        return [
            "ما هو الدرس الأهم الذي تعلمته في هذه الرحلة؟",
            "كيف تغيرت نظرتك إلى نفسك بعد هذه المحادثة؟",
            "ما هو الشيء الذي ستفعله بشكل مختلف غداً؟",
            "ماذا ستقول لنفسك قبل 10 سنوات؟",
            "من هو الشخص الذي تحتاج إلى مسامحته؟",
            "ما هو الخوف الذي تحتاج إلى مواجهته؟",
            "ما هي القيمة التي تريد العيش وفقاً لها؟",
            "ما هو الهدف الذي ستضعه لنفسك اليوم؟"
        ]
    
    def _initialize_challenge_questions(self) -> List[str]:
        """Initialize challenge questions."""
        return [
            "هل تخاف حقاً من الفشل، أم أنك تخاف من أن تكتشف أنك لم تحاول بما يكفي؟",
            "ماذا لو أن ما تسميه خوفاً هو في الحقيقة حماس مخفي؟",
            "هل تريد النجاح، أم تريد فقط ألا تفشل؟",
            "ما الذي تمنعه عن نفسك أكثر من أي شيء آخر؟",
            "إذا كنت تعلم أنك لا تستطيع الفشل، ماذا كنت ستفعل؟",
            "ما هي الحقيقة التي تخفيها عن نفسك؟",
            "ماذا ستفعل اليوم لو كنت تعلم أنك ستموت غداً؟",
            "ما هو الشيء الذي تنتظره لتشعر بالسعادة؟"
        ]
    
    def _initialize_greetings(self) -> List[str]:
        """Initialize greeting messages."""
        return [
            "مرحباً بك في هذه اللحظة الخاصة.",
            "أهلاً بك، كم هو جميل أن أراك مجدداً.",
            "سررت برؤيتك، لقد كنت أنتظر هذه اللحظة.",
            "مرحباً، أنا سعيد بأنك هنا.",
            "أهلاً، لقد كنت أتساءل متى ستأتي."
        ]
    
    def _initialize_farewells(self) -> List[str]:
        """Initialize farewell messages."""
        return [
            "الآن حان وقت العودة إلى حيث كنت.",
            "يجب أن تعود الآن، الحياة تنتظرك.",
            "لقد حان الوقت لنقول وداعاً.",
            "رحلتنا تنتهي هنا، لكن قصتك تستمر.",
            "سأفتقد هذه اللحظات معك، لكن يجب أن تذهب."
        ]
    
    def _initialize_emotional_keywords(self) -> Dict[str, Set[str]]:
        """Initialize keywords for emotion detection."""
        return {
            "curious": {"ماذا", "كيف", "لماذا", "فضول", "أريد أن أعرف", "اكتشاف", "استكشاف"},
            "nostalgic": {"تذكر", "أيام", "ماضي", "حنين", "كان", "سابق", "أمس", "ذكرى"},
            "hopeful": {"أمل", "تفاؤل", "مستقبل", "غداً", "إيجابي", "فرصة"},
            "anxious": {"قلق", "خوف", "توتر", "ضغط", "خائف", "متردد", "حائر"},
            "reflective": {"تأمل", "تفكير", "حكمة", "درس", "معنى", "فلسفة"},
            "grateful": {"شكر", "امتنان", "جميل", "رائع", "ممتن", "فضل"},
            "determined": {"سأفعل", "قادر", "عازم", "مصمم", "سأنجح", "ثقة"},
            "uncertain": {"ربما", "لست متأكداً", "حائر", "تردد", "شك"},
            "peaceful": {"سلام", "هدوء", "راحة", "طمأنينة", "استقرار"}
        }
    
    def _initialize_topic_keywords(self) -> Dict[str, Set[str]]:
        """Initialize keywords for topic detection."""
        return {
            "العمل": {"عمل", "وظيفة", "مهنة", "مهندس", "طبيب", "معلم", "مدير", "شركة", "مشروع"},
            "العلاقات": {"علاقة", "حب", "زواج", "صديق", "شريك", "عائلة", "أم", "أب", "أخ", "أخت"},
            "الصحة": {"صحة", "مرض", "رياضة", "تمارين", "نوم", "أكل", "غذاء", "لياقة", "طاقة"},
            "المال": {"مال", "ثروة", "فقر", "استثمار", "راتب", "ادخار", "ميزانية"},
            "التطور": {"تطور", "نمو", "تحسين", "تعلم", "تطوير", "تدريب", "مهارات", "معرفة"},
            "المستقبل": {"مستقبل", "غداً", "قادم", "أمل", "رؤية", "خطة", "طموح"},
            "الماضي": {"ماضي", "سابق", "أمس", "ذكرى", "ندم", "حنين", "تجربة"},
            "الروحانية": {"روح", "إيمان", "عبادة", "صلاة", "تأمل", "سلام", "قلب", "نفس"},
            "السعادة": {"سعادة", "فرح", "مرح", "ضحك", "بسمة", "إيجابية", "حياة جميلة"},
            "الخوف": {"خوف", "قلق", "رهاب", "تجنب", "خطر", "أمان", "حماية"}
        }
    
    def _initialize_depth_markers(self) -> Dict[str, int]:
        """Initialize markers for depth level detection."""
        return {
            "why": 2, "كيف": 2, "هل": 1, "ماذا لو": 3,
            "what is": 2, "فكر في": 2, "تأمل": 3,
            "deep": 2, "عميق": 3, "معقد": 3
        }
    
    def process_message(
        self,
        message: str,
        persona: Dict[str, Any],
        age: int,
        path_type: str,
        user_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Process user message and generate response.
        
        Args:
            message: User's message
            persona: Future self persona
            age: Target age
            path_type: Selected path
            user_context: Additional user context
            
        Returns:
            Structured dialogue response
        """
        try:
            # Analyze message
            analysis = self._analyze_message(message)
            
            # Update context
            self._update_context(analysis)
            
            # Update dialogue phase
            self._update_phase(analysis)
            
            # Generate response
            response = self._generate_response(
                message,
                analysis,
                persona,
                age,
                path_type
            )
            
            # Save history
            self._save_to_history(message, response, analysis)
            
            # Extract insights
            insights = self._extract_insights(message, analysis)
            if insights:
                self.insights_extracted.extend(insights)
            
            # Update emotional state
            self._update_emotional_state(analysis)
            
            return {
                "success": True,
                "response": asdict(response),
                "phase": self.phase.value,
                "depth": self.depth_level,
                "insights": insights,
                "context": asdict(self._get_current_context()),
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            self._logger.error(f"Error processing message: {str(e)}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "phase": self.phase.value,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _analyze_message(self, message: str) -> Dict[str, Any]:
        """Comprehensive analysis of user message."""
        message_lower = message.lower()
        
        analysis = {
            "length": len(message),
            "word_count": len(message.split()),
            "has_question": "?" in message or "؟" in message,
            "sentiment": self._detect_sentiment(message),
            "topics": self._extract_topics(message),
            "is_deep": self._is_deep_question(message),
            "emotions": self._detect_emotions(message),
            "questions": self._extract_questions(message),
            "complexity": self._calculate_complexity(message),
            "depth_request": self._detect_depth_request(message),
            "urgency": self._detect_urgency(message),
            "personal_reference": self._detect_personal_reference(message)
        }
        
        # Update topic frequency
        for topic in analysis["topics"]:
            self._topic_frequency[topic] += 1
        
        return analysis
    
    def _detect_sentiment(self, message: str) -> str:
        """Detect sentiment with advanced scoring."""
        positive_words = ["سعيد", "فرح", "حب", "أمل", "جميل", "رائع", "ممتاز", "حسن", "طيب", "جميل", "رائع"]
        negative_words = ["خوف", "حزن", "فشل", "ندم", "قلق", "توتر", "صعب", "مؤلم", "ألم", "كئيب", "حزين"]
        
        message_lower = message.lower()
        pos_score = sum(2 if w in message_lower else 0 for w in positive_words)
        neg_score = sum(2 if w in message_lower else 0 for w in negative_words)
        
        # Check for intensifiers
        intensifiers = ["جداً", "كثيراً", "أكثر", "ما زلت"]
        for w in intensifiers:
            if w in message_lower:
                if any(pw in message_lower for pw in positive_words):
                    pos_score += 1
                if any(nw in message_lower for nw in negative_words):
                    neg_score += 1
        
        if pos_score > neg_score:
            return "positive"
        elif neg_score > pos_score:
            return "negative"
        else:
            return "neutral"
    
    def _detect_emotions(self, message: str) -> List[str]:
        """Detect emotions with weighted scoring."""
        message_lower = message.lower()
        emotions = []
        emotion_scores = {}
        
        for emotion, keywords in self._emotional_keywords.items():
            score = sum(2 if keyword in message_lower else 0 for keyword in keywords)
            if score > 0:
                emotion_scores[emotion] = score
        
        # Sort by score and return top emotions
        sorted_emotions = sorted(emotion_scores.items(), key=lambda x: x[1], reverse=True)
        return [e for e, _ in sorted_emotions[:3]]
    
    def _extract_topics(self, message: str) -> List[str]:
        """Extract topics with confidence scoring."""
        message_lower = message.lower()
        topics = []
        
        for topic, keywords in self._topic_keywords.items():
            matches = sum(1 for k in keywords if k in message_lower)
            if matches > 0:
                topics.append((topic, matches))
        
        # Sort by match count and return top 3
        sorted_topics = sorted(topics, key=lambda x: x[1], reverse=True)
        return [t for t, _ in sorted_topics[:3]]
    
    def _is_deep_question(self, message: str) -> bool:
        """Determine if the question is deep."""
        # Check for deep markers
        deep_markers = ["لماذا", "كيف", "هل", "ماذا لو", "ما هو", "هل تظن", "فكر في"]
        message_lower = message.lower()
        
        has_marker = any(marker in message_lower for marker in deep_markers)
        has_length = len(message) > 30
        has_complexity = self._calculate_complexity(message) > 0.6
        
        return has_marker and (has_length or has_complexity)
    
    def _extract_questions(self, message: str) -> List[str]:
        """Extract questions from message."""
        questions = []
        # Split by question marks
        splits = message.split('؟') if '؟' in message else message.split('?')
        
        for sentence in splits:
            sentence = sentence.strip()
            if len(sentence) > 0:
                # Check if it looks like a question
                if any(marker in sentence for marker in ["لماذا", "كيف", "هل", "ماذا", "ما"]):
                    questions.append(sentence)
        
        return questions
    
    def _calculate_complexity(self, message: str) -> float:
        """Calculate message complexity score."""
        factors = [
            len(message) > 50,
            len(message.split()) > 10,
            bool(re.search(r'[،.؛:،]', message)),
            bool(re.search(r'[()""]', message)),
            any(marker in message for marker in ["لأن", "لكن", "مع أن", "بالرغم من"])
        ]
        
        score = sum(1 for f in factors if f) / len(factors)
        return score
    
    def _detect_depth_request(self, message: str) -> bool:
        """Detect if user is requesting deeper conversation."""
        depth_keywords = ["عميق", "أعمق", "تفصيلي", "معقد", "فلسفي", "جوهر"]
        return any(k in message.lower() for k in depth_keywords)
    
    def _detect_urgency(self, message: str) -> str:
        """Detect urgency level in message."""
        urgent_keywords = ["مهم", "عاجل", "حالاً", "ضروري", "مصيري"]
        message_lower = message.lower()
        
        if any(k in message_lower for k in urgent_keywords):
            return "high"
        elif len(message) < 15:
            return "low"
        else:
            return "medium"
    
    def _detect_personal_reference(self, message: str) -> bool:
        """Detect if message contains personal references."""
        personal_words = ["أنا", "نفسي", "حياتي", "مشاعري", "أحلامي", "أفكاري"]
        return any(w in message.lower() for w in personal_words)
    
    def _update_context(self, analysis: Dict[str, Any]) -> None:
        """Update dialogue context based on analysis."""
        self.depth_level = min(5, self.depth_level + 1 if analysis["is_deep"] else self.depth_level - 0.5)
        self.depth_level = max(1, self.depth_level)
        
        # Update engagement
        if analysis["length"] > 20:
            self._engagement_score = min(1.0, self._engagement_score + 0.05)
        else:
            self._engagement_score = max(0.1, self._engagement_score - 0.02)
        
        # Update trust (increases with personal references)
        if analysis.get("personal_reference", False):
            self._trust_level = min(0.9, self._trust_level + 0.05)
        
        # Track key themes
        for topic in analysis.get("topics", []):
            self._key_themes.append(topic)
    
    def _update_phase(self, analysis: Dict[str, Any]) -> None:
        """Update dialogue phase based on analysis and context."""
        current_phase = self.phase
        message_count = len(self.conversation_history)
        
        if current_phase == DialoguePhase.GREETING:
            if message_count >= 1:
                self.phase = DialoguePhase.EXPLORATION
        
        elif current_phase == DialoguePhase.EXPLORATION:
            if analysis.get("is_deep", False) or message_count > 3:
                self.phase = DialoguePhase.DEEP_CONVERSATION
        
        elif current_phase == DialoguePhase.DEEP_CONVERSATION:
            if message_count > 10 and analysis.get("sentiment") == "negative":
                self.phase = DialoguePhase.CHALLENGE
            elif self.depth_level >= 4:
                self.phase = DialoguePhase.REFLECTION
        
        elif current_phase == DialoguePhase.CHALLENGE:
            if analysis.get("sentiment") == "positive" and message_count > 15:
                self.phase = DialoguePhase.REFLECTION
            elif message_count > 18:
                self.phase = DialoguePhase.REFLECTION
        
        elif current_phase == DialoguePhase.REFLECTION:
            if message_count > 20:
                self.phase = DialoguePhase.FAREWELL
            elif "integration" in analysis.get("topics", []):
                self.phase = DialoguePhase.INTEGRATION
        
        elif current_phase == DialoguePhase.FAREWELL:
            if message_count > 22:
                self.phase = DialoguePhase.CLOSURE
        
        # Log phase change
        if self.phase != current_phase:
            self._logger.info(f"🔄 Phase changed: {current_phase.value} → {self.phase.value}")
    
    def _update_emotional_state(self, analysis: Dict[str, Any]) -> None:
        """Update emotional state based on analysis."""
        emotions = analysis.get("emotions", ["curious"])
        if emotions:
            # Prioritize stronger emotional signals
            priority = ["anxious", "determined", "hopeful", "nostalgic", "reflective", "grateful"]
            for p in priority:
                if p in emotions:
                    self._emotional_state = EmotionalState(p)
                    break
            else:
                self._emotional_state = EmotionalState(emotions[0])
    
    def _generate_response(
        self,
        message: str,
        analysis: Dict[str, Any],
        persona: Dict[str, Any],
        age: int,
        path_type: str
    ) -> DialogueResponse:
        """Generate appropriate response."""
        
        # Get phase-specific template
        phase_templates = self._templates.get(self.phase.value, self._templates["exploration"])
        
        # Select template based on emotional state
        emotional_state = self._emotional_state.value
        templates = phase_templates.get(emotional_state, phase_templates.get("default", []))
        
        # Select random template
        template = random.choice(templates) if templates else "I understand your message."
        
        # Fill template with context
        filled_text = self._fill_template(
            template,
            message,
            analysis,
            persona,
            age
        )
        
        # Generate additional elements
        wisdom = self._get_wisdom(analysis.get("topics", []))
        reflection = self._get_reflection_question()
        suggestions = self._get_suggestions(analysis)
        
        # Determine tone
        tone = self._determine_tone(analysis)
        
        # Check if it's farewell
        is_farewell = self.phase in [DialoguePhase.FAREWELL, DialoguePhase.CLOSURE]
        
        # Create response
        response = DialogueResponse(
            text=filled_text,
            phase=self.phase.value,
            depth=int(self.depth_level),
            tone=tone,
            emotional_response=emotional_state,
            should_challenge=self.phase == DialoguePhase.CHALLENGE,
            is_farewell=is_farewell,
            emotions_detected=analysis.get("emotions", []),
            suggestions=suggestions,
            wisdom_shared=wisdom,
            reflection_question=reflection if self.phase == DialoguePhase.REFLECTION else None,
            confidence=self._calculate_response_confidence(analysis),
            requires_action=self.phase == DialoguePhase.COMMITMENT,
            next_phase_suggestion=self._suggest_next_phase()
        )
        
        return response
    
    def _fill_template(
        self,
        template: str,
        message: str,
        analysis: Dict[str, Any],
        persona: Dict[str, Any],
        age: int
    ) -> str:
        """Fill template with context data."""
        # Extract data
        topics = analysis.get("topics", ["الحياة"])
        main_topic = topics[0] if topics else "الحياة"
        
        # Random selections
        greeting = random.choice(self._greeting_variants)
        farewell = random.choice(self._farewell_variants)
        wisdom = random.choice(self._wisdom_collection.get("life", []))
        reflection = random.choice(self._reflection_questions)
        challenge = random.choice(self._challenge_questions)
        
        # Build response
        response = template.format(
            greeting=greeting,
            topic=main_topic,
            topic_hint=f"أرى أن {main_topic} كان مهماً بالنسبة لك.",
            reflection=reflection,
            wisdom_share=wisdom,
            challenge_question=challenge,
            farewell=farewell,
            wisdom_final=wisdom,
            reflection_insight=random.choice([
                "أدركت أن الحياة ليست ما جمعته، بل ما عشته.",
                "تعلمت أن أهم شيء هو العلاقات التي نبنيها.",
                "الحياة قصيرة جداً لتضيعها في القلق.",
                "النمو الحقيقي يبدأ عندما تخرج من منطقة راحتك."
            ])
        )
        
        # Add age reference if appropriate
        if "age" in template or age:
            response += f" أنا في {age} الآن، وأرى الأمور بشكل مختلف."
        
        return response
    
    def _get_wisdom(self, topics: List[str]) -> str:
        """Get wisdom based on topics."""
        wisdom_pool = []
        
        # Collect wisdom from relevant categories
        for topic in topics:
            for category, quotes in self._wisdom_collection.items():
                if any(t in category for t in ["life", "relationships", "growth"]):
                    wisdom_pool.extend(quotes)
        
        if not wisdom_pool:
            wisdom_pool = self._wisdom_collection.get("life", [])
        
        return random.choice(wisdom_pool) if wisdom_pool else "الحكمة تأتي مع التجربة."
    
    def _get_reflection_question(self) -> Optional[str]:
        """Get a reflection question."""
        return random.choice(self._reflection_questions) if self._reflection_questions else None
    
    def _get_suggestions(self, analysis: Dict[str, Any]) -> List[str]:
        """Generate contextual suggestions."""
        suggestions_map = {
            "العمل": [
                "كيف تشعر تجاه مهنتك الحالية؟",
                "هل حققت ما كنت تطمح إليه في عملك؟",
                "ما هو أكبر إنجاز عمل تحققه؟"
            ],
            "العلاقات": [
                "كيف تغيرت علاقاتك مع مرور الوقت؟",
                "هل وجدت الشخص الذي تشاركه حياتك؟",
                "ما هي أهم علاقة في حياتك الآن؟"
            ],
            "الصحة": [
                "كيف أثر التقدم في العمر على صحتك؟",
                "ماذا كنت تتمنى لو فعلته للحفاظ على صحتك؟",
                "ما هي عاداتك الصحية اليومية؟"
            ],
            "المال": [
                "هل حققت الاستقرار المالي الذي كنت تطمح إليه؟",
                "ما هي نصيحتك حول التعامل مع المال؟",
                "كيف تغيرت نظرتك للمال مع مرور الوقت؟"
            ],
            "المستقبل": [
                "ماذا تتمنى أن ترى في مستقبلك؟",
                "كيف تستعد للمستقبل؟",
                "ما هي خططك للسنوات القادمة؟"
            ],
            "السعادة": [
                "ما هو سر سعادتك؟",
                "ماذا تعني لك السعادة الآن؟",
                "كيف تجد السعادة في حياتك اليومية؟"
            ]
        }
        
        topics = analysis.get("topics", [])
        all_suggestions = []
        for topic in topics:
            if topic in suggestions_map:
                all_suggestions.extend(suggestions_map[topic])
        
        # If no suggestions, add general ones
        if not all_suggestions:
            all_suggestions = [
                "كيف تشعر الآن بعد هذه المحادثة؟",
                "ما هو الشيء الذي ستغيره في حياتك؟",
                "ما هو الدرس الأهم الذي تعلمته اليوم؟"
            ]
        
        return random.sample(all_suggestions, min(3, len(all_suggestions)))
    
    def _determine_tone(self, analysis: Dict[str, Any]) -> str:
        """Determine appropriate tone based on analysis."""
        sentiment = analysis.get("sentiment", "neutral")
        
        if sentiment == "negative":
            return "compassionate"
        elif sentiment == "positive":
            return "encouraging"
        elif self.phase == DialoguePhase.CHALLENGE:
            return "thoughtful"
        elif self.phase == DialoguePhase.REFLECTION:
            return "reflective"
        else:
            return "neutral"
    
    def _calculate_response_confidence(self, analysis: Dict[str, Any]) -> float:
        """Calculate confidence score for response."""
        confidence = 0.7  # Base confidence
        
        # Adjust based on analysis
        if analysis.get("topics"):
            confidence += 0.05
        if analysis.get("emotions"):
            confidence += 0.05
        if analysis.get("personal_reference", False):
            confidence += 0.05
        if self._trust_level > 0.5:
            confidence += 0.05
        
        # Reduce if uncertain
        if "uncertain" in analysis.get("emotions", []):
            confidence -= 0.1
        
        return min(0.95, max(0.4, confidence))
    
    def _suggest_next_phase(self) -> Optional[str]:
        """Suggest next phase based on current state."""
        phase_flow = {
            DialoguePhase.GREETING: DialoguePhase.EXPLORATION.value,
            DialoguePhase.EXPLORATION: DialoguePhase.DEEP_CONVERSATION.value,
            DialoguePhase.DEEP_CONVERSATION: DialoguePhase.REFLECTION.value,
            DialoguePhase.REFLECTION: DialoguePhase.FAREWELL.value,
            DialoguePhase.FAREWELL: DialoguePhase.CLOSURE.value
        }
        
        return phase_flow.get(self.phase, self.phase.value)
    
    def _save_to_history(
        self,
        message: str,
        response: DialogueResponse,
        analysis: Dict[str, Any]
    ) -> None:
        """Save interaction to history."""
        self.conversation_history.append({
            "user_message": message,
            "response": asdict(response),
            "phase": self.phase.value,
            "analysis": analysis,
            "timestamp": datetime.utcnow().isoformat()
        })
    
    def _extract_insights(self, message: str, analysis: Dict[str, Any]) -> List[str]:
        """Extract insights from user message."""
        insights = []
        message_lower = message.lower()
        
        # Check for emotional insights
        if analysis.get("sentiment") == "negative":
            emotions = ', '.join(analysis.get('emotions', ['صعبة']))
            insights.append(f"المستخدم يعبر عن مشاعر {emotions}")
        
        # Check for specific insights
        if "ندم" in message_lower:
            insights.append("المستخدم يعبر عن الندم - فرصة للتحول")
        if "تعلم" in message_lower:
            insights.append("المستخدم يبحث عن التعلم والنمو")
        if "أمل" in message_lower or "مستقبل" in message_lower:
            insights.append("المستخدم ينظر إلى المستقبل بأمل")
        if "خوف" in message_lower or "قلق" in message_lower:
            insights.append("المستخدم يعبر عن مخاوف - يحتاج إلى التشجيع")
        if "حلم" in message_lower:
            insights.append("المستخدم يشارك أحلامه - لحظة مهمة")
        if "علاقة" in message_lower:
            insights.append("العلاقات مهمة للمستخدم - استثمر في هذا الموضوع")
        
        # Topic-based insights
        for topic in analysis.get("topics", []):
            if topic in ["العمل", "المال"]:
                insights.append(f"موضوع {topic} حاضر بقوة في تفكير المستخدم")
        
        return insights[:5]  # Limit to 5 insights
    
    def _get_current_context(self) -> DialogueContext:
        """Get current dialogue context."""
        return DialogueContext(
            phase=self.phase.value,
            depth_level=self.depth_level,
            emotional_state=self._emotional_state.value,
            trust_level=self._trust_level,
            engagement_score=self._engagement_score,
            topics_discussed=list(self._topic_frequency.keys()),
            key_insights=self.insights_extracted[-5:],
            message_count=len(self.conversation_history),
            last_message_time=datetime.utcnow().isoformat(),
            complexity_level=min(5, int(self.depth_level * 1.5)),
            personality_match=0.7
        )
    
    def get_conversation_summary(self) -> Dict[str, Any]:
        """Get comprehensive conversation summary."""
        return {
            "total_messages": len(self.conversation_history),
            "phases": [h["phase"] for h in self.conversation_history],
            "insights": self.insights_extracted,
            "depth_level": self.depth_level,
            "key_topics": self._get_key_topics(),
            "emotional_journey": self._get_emotional_journey(),
            "trust_level": self._trust_level,
            "engagement_score": self._engagement_score,
            "current_phase": self.phase.value,
            "wisdom_shared": self._wisdom_shared[-3:],
            "created_at": datetime.utcnow().isoformat()
        }
    
    def _get_key_topics(self) -> List[str]:
        """Extract key topics from conversation."""
        topic_counter = Counter(self._key_themes)
        sorted_topics = sorted(topic_counter.items(), key=lambda x: x[1], reverse=True)
        return [topic for topic, _ in sorted_topics[:5]]
    
    def _get_emotional_journey(self) -> Dict[str, Any]:
        """Track emotional journey throughout conversation."""
        emotions = []
        for entry in self.conversation_history:
            analysis = entry.get("analysis", {})
            if analysis.get("emotions"):
                emotions.extend(analysis["emotions"])
        
        emotion_counter = Counter(emotions)
        return {
            "dominant_emotions": emotion_counter.most_common(3),
            "emotional_richness": len(emotion_counter),
            "journey": [
                {
                    "phase": entry["phase"],
                    "emotions": entry.get("analysis", {}).get("emotions", [])
                }
                for entry in self.conversation_history[-10:]
            ]
        }
    
    def reset(self) -> None:
        """Reset the dialogue engine state."""
        self.phase = DialoguePhase.GREETING
        self.conversation_history = []
        self.depth_level = 1
        self.insights_extracted = []
        self._emotional_state = EmotionalState.CURIOUS
        self._trust_level = 0.3
        self._engagement_score = 0.5
        self._topic_frequency.clear()
        self._key_themes = []
        self._wisdom_shared = []
        self._logger.info("🔄 Dialogue engine reset")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get engine statistics."""
        return {
            "total_messages": len(self.conversation_history),
            "depth_level": self.depth_level,
            "trust_level": self._trust_level,
            "engagement_score": self._engagement_score,
            "emotional_state": self._emotional_state.value,
            "phase": self.phase.value,
            "insights_count": len(self.insights_extracted)
        }