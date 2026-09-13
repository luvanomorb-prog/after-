# src/conversation/return_ritual.py
from typing import Dict, Any, List, Optional, Tuple
from enum import Enum
from dataclasses import dataclass, field, asdict
from datetime import datetime
import random
import logging
import json
from collections import defaultdict

logger = logging.getLogger(__name__)


class ReturnPhase(str, Enum):
    """Phases of the return ritual."""
    FAREWELL = "farewell"          # الوداع
    REFLECTION = "reflection"      # التأمل
    EXTRACTION = "extraction"      # استخلاص الدروس
    COMMITMENT = "commitment"      # الالتزام
    CLOSURE = "closure"            # الإغلاق
    INTEGRATION = "integration"    # التكامل


class EmotionType(str, Enum):
    """Types of emotions detected during the ritual."""
    GRATITUDE = "gratitude"
    NOSTALGIA = "nostalgia"
    HOPE = "hope"
    REGRET = "regret"
    DETERMINATION = "determination"
    PEACE = "peace"
    EXCITEMENT = "excitement"
    CONTEMPLATION = "contemplation"


@dataclass
class RitualStep:
    """Data class for a ritual step."""
    phase: str
    title: str
    description: str
    reflection_question: str
    action_items: List[str]
    emotional_tone: str
    duration_minutes: int
    order: int
    is_optional: bool = False
    completion_criteria: List[str] = field(default_factory=list)


@dataclass
class ExtractedLesson:
    """Data class for an extracted lesson."""
    id: str
    category: str
    title: str
    description: str
    source: str
    emotional_impact: float
    confidence: float
    action_steps: List[str]
    related_insights: List[str] = field(default_factory=list)
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())


@dataclass
class ReturnRitualResult:
    """Complete result of the return ritual."""
    farewell_message: str
    reflections: List[Dict[str, Any]]
    lessons: List[Dict[str, Any]]
    three_steps: List[Dict[str, Any]]
    closure_message: str
    emotional_journey: Dict[str, Any]
    integration_meditation: str
    ritual_steps: List[Dict[str, Any]]
    summary: Dict[str, Any]
    phase: str
    completed: bool
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())


class ReturnRitual:
    """
    Advanced return ritual for transitioning from future self back to present.
    
    Features:
    - Multi-phase ritual structure
    - Personalized farewell and closure
    - Emotional journey tracking
    - Actionable lesson extraction
    - Integration meditation
    - Completion tracking
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the return ritual.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.ReturnRitual")
        
        # Initialize state
        self.extracted_lessons: List[ExtractedLesson] = []
        self.commitments: List[Dict[str, Any]] = []
        self.phase = ReturnPhase.FAREWELL
        self._emotional_state: Dict[str, float] = {}
        self._ritual_history: List[Dict[str, Any]] = []
        
        # Load templates
        self._farewell_templates = self._initialize_farewell_templates()
        self._reflection_prompts = self._initialize_reflection_prompts()
        self._closure_templates = self._initialize_closure_templates()
        self._meditation_scripts = self._initialize_meditation_scripts()
        self._emotional_journey_patterns = self._initialize_emotional_patterns()
    
    def _initialize_farewell_templates(self) -> Dict[str, List[str]]:
        """Initialize farewell message templates by personality type."""
        return {
            "analyst": [
                "لقد حان الوقت لتعود إلى حيث كنت. أحضر معك التحليلات والرؤى التي اكتسبتها.",
                "بعد هذا التحليل العميق، حان وقت التطبيق. المستقبل ينتظر بياناتك.",
                "العقل يحلل، والروح تختار. كنت رفيقاً جيداً في هذه الرحلة التحليلية."
            ],
            "diplomat": [
                "رحلة جميلة كانت. خذ معك العلاقات والقيم التي اكتشفتها.",
                "وداعاً صديقي. تذكر أن التواصل هو مفتاح كل مستقبل جميل.",
                "لقد بنينا جسراً بين الماضي والمستقبل. الآن حان وقت المشي عليه."
            ],
            "sentinel": [
                "المهام أنجزت، والدروس استخلصت. العودة الآن للواقع المنظم.",
                "كانت رحلة منظمة وهادفة. خذ معك هيكلك الجديد للحياة.",
                "الالتزام والانضباط قاداك إلى هنا. استمر في نفس الطريق."
            ],
            "explorer": [
                "المغامرة انتهت، لكن الاكتشافات تبدأ الآن. خذ شجاعتك معك.",
                "وداعاً! أتمنى أن تكون المغامرة قد علمتك شيئاً جديداً عن نفسك.",
                "العودة ليست نهاية، بل بداية مغامرة جديدة في الحاضر."
            ],
            "visionary": [
                "الرؤية واضحة الآن. حان وقت تحويل الأحلام إلى واقع.",
                "بعينيك رأيت المستقبل. الآن بيديك ستبنيه.",
                "كل رحلة تبدأ بخطوة، وكل مستقبل يبدأ بحلم. أنت جاهز."
            ],
            "pragmatist": [
                "النظرية انتهت، حان وقت التطبيق. المستقبل في يديك الآن.",
                "خطة واضحة، وأهداف محددة. العودة للبدء في التنفيذ.",
                "المستقبل يُبنى بالقرارات العملية. اتخذ خطوتك التالية."
            ],
            "humanist": [
                "قلبك الآن مليء بالحب والحكمة. شاركها مع من حولك.",
                "الإنسانية هي البوصلة. خذها معك في كل خطوة.",
                "كونك إنساناً هو أعظم هدية. استخدمها لصنع مستقبل أفضل."
            ],
            "innovator": [
                "الابتكار يبدأ هنا. خذ أفكارك الجديدة وغير بها العالم.",
                "كل اختراع يبدأ بفكرة جريئة. أنت الآن تملكها.",
                "التغيير يبدأ من الداخل. أنت مستعد لإحداث الفرق."
            ]
        }
    
    def _initialize_reflection_prompts(self) -> Dict[str, List[Dict[str, Any]]]:
        """Initialize reflection prompts by phase and emotion."""
        return {
            "gratitude": [
                {
                    "question": "ما هو الشيء الذي تشعر بالامتنان له في حياتك اليوم؟",
                    "depth": 2,
                    "emotional_tone": "gratitude"
                },
                {
                    "question": "من هم الأشخاص الذين تشعر بالامتنان لوجودهم في حياتك؟",
                    "depth": 3,
                    "emotional_tone": "gratitude"
                },
                {
                    "question": "كيف يمكنك التعبير عن الامتنان بشكل أكبر في حياتك اليومية؟",
                    "depth": 2,
                    "emotional_tone": "gratitude"
                }
            ],
            "regret": [
                {
                    "question": "ما هو الشيء الذي تتمنى لو فعلته بشكل مختلف؟",
                    "depth": 3,
                    "emotional_tone": "regret"
                },
                {
                    "question": "كيف يمكنك تحويل الندم إلى حكمة للمستقبل؟",
                    "depth": 2,
                    "emotional_tone": "regret"
                },
                {
                    "question": "ما هي الدروس التي تعلمتها من أخطائك السابقة؟",
                    "depth": 2,
                    "emotional_tone": "regret"
                }
            ],
            "hope": [
                {
                    "question": "ما هو الأمل الذي تحمله للمستقبل؟",
                    "depth": 2,
                    "emotional_tone": "hope"
                },
                {
                    "question": "كيف يمكنك تحويل أملّك إلى خطة عمل؟",
                    "depth": 3,
                    "emotional_tone": "hope"
                },
                {
                    "question": "من يحتاج إلى سماع رسالة الأمل التي حملتها معك؟",
                    "depth": 2,
                    "emotional_tone": "hope"
                }
            ],
            "determination": [
                {
                    "question": "ما هو التزامك الأكبر للسنوات القادمة؟",
                    "depth": 3,
                    "emotional_tone": "determination"
                },
                {
                    "question": "كيف ستتجاوز العقبات التي قد تواجهك؟",
                    "depth": 2,
                    "emotional_tone": "determination"
                },
                {
                    "question": "ما هي الخطوة الأولى التي ستتخذها غداً؟",
                    "depth": 2,
                    "emotional_tone": "determination"
                }
            ]
        }
    
    def _initialize_closure_templates(self) -> Dict[str, List[str]]:
        """Initialize closure message templates."""
        return {
            "general": [
                """🎭 **ما رأيته ليس مستقبلك الحتمي.**

إنه أحد المستقبلات المحتملة التي يمكن أن تنتج عن قراراتك الحالية.

💭 **تذكر دائماً:**
- أنت صانع مستقبلك
- كل قرار صغير يحدث فرقاً
- الحاضر هو كل ما تملك""",
                
                """🌟 **الحكمة التي أخذتها معك:**

كل رحلة تعلم شيئاً. هذه الرحلة علمتك أن:
- المستقبل ليس قدراً، بل اختيار
- الحكمة تأتي من التجربة، وليس من العمر فقط
- التغيير الحقيقي يبدأ من الداخل""",
                
                """🌈 **عودة جديدة، بداية جديدة:**

أنت الآن مختلف. الرحلة غيرتك.
- أنت تحمل حكمة جديدة
- أنت تحمل أهدافاً أوضح
- أنت تحمل نسخة أفضل من نفسك"""
            ],
            "analyst": [
                """🔍 **التحليل يقود إلى العمل:**

البيانات جمعت، التحليل اكتمل، والحان وقت التنفيذ.
المستقبل ينتظر قراراتك المدروسة."""
            ],
            "diplomat": [
                """🤝 **العلاقات تصنع المستقبل:**

العودة إلى الحاضر تحمل معها قوة العلاقات التي بنيتها.
استثمر فيها، فهي كنزك الحقيقي."""
            ]
        }
    
    def _initialize_meditation_scripts(self) -> Dict[str, str]:
        """Initialize meditation scripts for integration phase."""
        return {
            "breath": """
خذ نفساً عميقاً...

أغلق عينيك...
تخيل أنك تتنفس الحكمة التي اكتسبتها...
ومع كل زفير، تطلق ما لا تحتاج إليه...

أنت الآن هنا، في الحاضر،
تحمل معك كل ما تعلمته،
وتترك خلفك كل ما لم يعد يخدمك.

استمر في التنفس...
واشعر بالسلام يعم داخلك...
""",
            "visualization": """
أغمض عينيك وتخيل...

أنت تقف على شاطئ بحيرة صافية.
في يدك حقيبة تحمل دروسك وحكمتك.
تفتح الحقيبة وتأخذ كل درس،
وتضعه في ماء البحيرة،
فيتحول كل درس إلى ضوء ساطع...

مع كل درس، يضيء الماء أكثر...
حتى تصبح البحيرة كلها نوراً...

هذا النور هو مستقبلك الجديد.
أنت تحمله معك الآن.
""",
            "grounding": """
اشعر بقدميك على الأرض...

أنت هنا، في الحاضر.
الماضي تعلمت منه، والمستقبل ينتظرك،
ولكنك الآن، في هذه اللحظة،
أنت كامل، أنت حاضر، أنت قوي.

خذ هذه القوة معك.
أنت مستعد.
"""
        }
    
    def _initialize_emotional_patterns(self) -> Dict[str, List[str]]:
        """Initialize patterns for emotional journey detection."""
        return {
            "gratitude": ["شكر", "امتنان", "حمد", "جميل", "رائع", "أشكر"],
            "nostalgia": ["أشتاق", "تذكر", "أيام", "ماضي", "حنين"],
            "hope": ["أمل", "تفاؤل", "بشرى", "نور", "غد", "أحلام"],
            "regret": ["ندم", "لو", "ليت", "أخطأت", "كان ينبغي"],
            "determination": ["سأفعل", "قادر", "عازم", "مصمم", "سأنجح"],
            "peace": ["سلام", "هدوء", "راحة", "طمأنينة", "استقرار"],
            "excitement": ["متحمس", "شغف", "حماس", "مفعم", "متألق"],
            "contemplation": ["تأمل", "تفكير", "تدبر", "تمعن", "بحث"]
        }
    
    def process_return(
        self,
        conversation_summary: Dict[str, Any],
        user_answers: Dict[str, Any],
        persona: Dict[str, Any],
        user_profile: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Process the return ritual with comprehensive personalization.
        
        Args:
            conversation_summary: Summary of the conversation
            user_answers: User's answers during the journey
            persona: The future self persona
            user_profile: Optional user profile for personalization
            
        Returns:
            Complete return ritual result
        """
        try:
            # Initialize result
            self.phase = ReturnPhase.FAREWELL
            
            # Detect emotional journey
            emotional_journey = self._analyze_emotional_journey(
                conversation_summary,
                user_answers
            )
            
            # 1. Farewell phase
            farewell_message = self._generate_farewell(persona, emotional_journey)
            self.phase = ReturnPhase.FAREWELL
            
            # 2. Reflection phase
            reflections = self._generate_reflections(
                conversation_summary,
                user_answers,
                emotional_journey
            )
            self.phase = ReturnPhase.REFLECTION
            
            # 3. Extraction phase
            lessons = self._extract_lessons(
                conversation_summary,
                user_answers,
                emotional_journey
            )
            self.extracted_lessons = lessons
            self.phase = ReturnPhase.EXTRACTION
            
            # 4. Commitment phase
            three_steps = self._extract_three_steps(lessons, user_answers)
            commitments = self._generate_commitments(three_steps)
            self.commitments = commitments
            self.phase = ReturnPhase.COMMITMENT
            
            # 5. Integration phase
            integration_meditation = self._generate_integration_meditation(
                emotional_journey,
                lessons
            )
            self.phase = ReturnPhase.INTEGRATION
            
            # 6. Closure phase
            closure_message = self._generate_closure(
                persona,
                three_steps,
                emotional_journey
            )
            self.phase = ReturnPhase.CLOSURE
            
            # Generate ritual steps
            ritual_steps = self._generate_ritual_steps(three_steps, emotional_journey)
            
            # Create result
            result = ReturnRitualResult(
                farewell_message=farewell_message,
                reflections=reflections,
                lessons=[asdict(l) for l in lessons],
                three_steps=three_steps,
                closure_message=closure_message,
                emotional_journey=emotional_journey,
                integration_meditation=integration_meditation,
                ritual_steps=ritual_steps,
                summary=self._generate_summary(lessons, commitments),
                phase=self.phase.value,
                completed=True
            )
            
            # Log completion
            self._logger.info(f"✅ Return ritual completed with {len(lessons)} lessons")
            
            return {
                "success": True,
                "data": asdict(result),
                "phase": self.phase.value,
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            self._logger.error(f"Error processing return ritual: {str(e)}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "phase": self.phase.value,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _analyze_emotional_journey(
        self,
        summary: Dict[str, Any],
        answers: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze the emotional journey throughout the conversation."""
        emotions = defaultdict(float)
        total_weight = 0
        
        # Analyze summary
        summary_text = json.dumps(summary)
        for emotion, patterns in self._emotional_journey_patterns.items():
            count = sum(1 for p in patterns if p in summary_text)
            if count > 0:
                emotions[emotion] += count * 0.3
                total_weight += count * 0.3
        
        # Analyze answers
        for q_id, answer in answers.items():
            if isinstance(answer, dict):
                text = answer.get("text", "")
                for emotion, patterns in self._emotional_journey_patterns.items():
                    count = sum(1 for p in patterns if p in text)
                    if count > 0:
                        emotions[emotion] += count * 0.2
                        total_weight += count * 0.2
        
        # Normalize
        if total_weight > 0:
            for emotion in emotions:
                emotions[emotion] = min(1.0, emotions[emotion] / total_weight * 2)
        else:
            # Default emotional distribution
            emotions = {
                "contemplation": 0.4,
                "hope": 0.3,
                "peace": 0.3
            }
        
        # Determine primary emotion
        primary_emotion = max(emotions.items(), key=lambda x: x[1])
        
        return {
            "primary_emotion": primary_emotion[0],
            "intensity": primary_emotion[1],
            "emotional_spectrum": dict(emotions),
            "emotional_richness": len(emotions),
            "dominant_patterns": self._extract_dominant_patterns(emotions)
        }
    
    def _extract_dominant_patterns(self, emotions: Dict[str, float]) -> List[str]:
        """Extract dominant emotional patterns."""
        patterns = []
        sorted_emotions = sorted(emotions.items(), key=lambda x: x[1], reverse=True)
        
        for emotion, score in sorted_emotions[:3]:
            if score > 0.3:
                patterns.append(f"{emotion}: {score:.2f}")
        
        return patterns
    
    def _generate_farewell(
        self,
        persona: Dict[str, Any],
        emotional_journey: Dict[str, Any]
    ) -> str:
        """Generate personalized farewell message."""
        # Determine personality type
        personality_type = persona.get("stage", "general")
        
        # Get templates for personality type
        templates = self._farewell_templates.get(
            personality_type,
            self._farewell_templates["general"]
        )
        
        # Select template based on emotional journey
        primary_emotion = emotional_journey.get("primary_emotion", "contemplation")
        
        if primary_emotion in ["gratitude", "hope"]:
            template = templates[0] if templates else templates
        elif primary_emotion in ["regret", "contemplation"]:
            template = templates[1] if len(templates) > 1 else templates[0]
        else:
            template = templates[-1] if templates else templates
        
        # Personalize with age and wisdom
        age = persona.get("age", 50)
        wisdom_quote = persona.get("wisdom_quote", "الحياة رحلة مستمرة من التعلم.")
        
        return f"""{template}

🌟 **حكمة من نسختك المستقبلية في عمر {age}:**
"{wisdom_quote}"

💫 {self._generate_farewell_emotional_note(primary_emotion)}
"""
    
    def _generate_farewell_emotional_note(self, emotion: str) -> str:
        """Generate emotional note for farewell."""
        notes = {
            "gratitude": "عِش كل لحظة بامتنان، فهي هدية لا تتكرر.",
            "hope": "الأمل هو البوصلة التي ترشدك في رحلتك.",
            "regret": "لا تنظر إلى الوراء بندم، بل انظر إلى الأمام بحكمة.",
            "determination": "عزيمتك هي مفتاح مستقبلك. استمر في السعي.",
            "peace": "السلام الداخلي هو أعظم إنجاز يمكنك تحقيقه.",
            "excitement": "الحماس هو وقود الإنجاز. احتفظ به دائماً.",
            "contemplation": "التأمل هو الطريق إلى الحكمة العميقة.",
            "nostalgia": "الذكريات الجميلة هي كنز لا يفنى."
        }
        return notes.get(emotion, "رحلة العودة تبدأ بحكمة واكتشاف.")
    
    def _generate_reflections(
        self,
        summary: Dict[str, Any],
        answers: Dict[str, Any],
        emotional_journey: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate personalized reflection prompts."""
        reflections = []
        
        # Select prompts based on primary emotion
        primary_emotion = emotional_journey.get("primary_emotion", "contemplation")
        prompts = self._reflection_prompts.get(primary_emotion, [])
        
        if not prompts:
            # Fallback to general prompts
            prompts = self._reflection_prompts.get("contemplation", [])
        
        # Add personalized reflection
        for prompt in prompts[:3]:
            reflections.append({
                "question": prompt["question"],
                "depth": prompt.get("depth", 2),
                "emotional_tone": prompt.get("emotional_tone", "neutral"),
                "prompt": self._generate_reflection_guidance(prompt.get("emotional_tone", "neutral"))
            })
        
        # Add context-specific reflections
        insights = summary.get("insights", [])
        if insights:
            reflections.append({
                "question": "ما هو البصيرة التي أثرت فيك أكثر من غيرها؟",
                "depth": 3,
                "emotional_tone": "contemplation",
                "prompt": "تأمل في الكلمات التي لامست روحك أكثر من غيرها"
            })
        
        return reflections
    
    def _generate_reflection_guidance(self, emotional_tone: str) -> str:
        """Generate guidance for reflection based on emotional tone."""
        guidance = {
            "gratitude": "خذ لحظة لتشعر بالامتنان في قلبك قبل الإجابة.",
            "regret": "تعامل مع مشاعر الندم برفق، فهي حكمة الماضي.",
            "hope": "دع الأمل يملأ قلبك وأنت تتأمل مستقبلك.",
            "determination": "اشعر بالقوة والعزيمة وأنت تفكر في خطوتك التالية.",
            "peace": "تنفس بعمق وأجب من مكان الهدوء الداخلي.",
            "contemplation": "اسمح لأفكارك أن تتجول بحرية قبل أن تجيب."
        }
        return guidance.get(emotional_tone, "تأمل في السؤال من قلبك قبل الإجابة.")
    
    def _extract_lessons(
        self,
        summary: Dict[str, Any],
        answers: Dict[str, Any],
        emotional_journey: Dict[str, Any]
    ) -> List[ExtractedLesson]:
        """Extract and structure lessons from the conversation."""
        lessons = []
        lesson_counter = 0
        
        # Extract from insights
        insights = summary.get("insights", [])
        for insight in insights[:5]:
            lesson_counter += 1
            lessons.append(
                ExtractedLesson(
                    id=f"lesson_{lesson_counter}",
                    category="insight",
                    title=f"بصيرة {lesson_counter}",
                    description=insight[:200],
                    source="conversation_insights",
                    emotional_impact=self._calculate_emotional_impact(insight),
                    confidence=0.7,
                    action_steps=self._generate_action_steps_for_insight(insight),
                    related_insights=[insight]
                )
            )
        
        # Extract from answers
        for q_id, answer in answers.items():
            if isinstance(answer, dict):
                text = answer.get("text", "")
                
                if len(text) > 50:
                    # Check for meaningful content
                    lesson_counter += 1
                    category = self._categorize_lesson(text)
                    
                    lessons.append(
                        ExtractedLesson(
                            id=f"lesson_{lesson_counter}",
                            category=category,
                            title=f"درس من السؤال {q_id}",
                            description=text[:200],
                            source=f"answer_{q_id}",
                            emotional_impact=self._calculate_emotional_impact(text),
                            confidence=0.6,
                            action_steps=self._generate_action_steps(text),
                            related_insights=self._extract_related_insights(text)
                        )
                    )
        
        # Ensure we have at least 3 lessons
        if len(lessons) < 3:
            default_lessons = self._generate_default_lessons()
            lessons.extend(default_lessons[:3 - len(lessons)])
        
        # Sort by emotional impact
        lessons.sort(key=lambda x: x.emotional_impact, reverse=True)
        
        return lessons[:7]  # Limit to top 7 lessons
    
    def _calculate_emotional_impact(self, text: str) -> float:
        """Calculate emotional impact score of a text."""
        impact = 0.5  # Base
        
        # Check for emotional language
        emotional_words = ["أحب", "أشعر", "قلب", "عاطفة", "ألم", "فرح", "حزن", "شوق", "أمل"]
        impact += sum(0.05 for word in emotional_words if word in text)
        
        # Check for depth
        if len(text) > 100:
            impact += 0.1
        if "?" in text:
            impact += 0.1
        
        return min(1.0, impact)
    
    def _categorize_lesson(self, text: str) -> str:
        """Categorize a lesson based on its content."""
        categories = {
            "self_knowledge": ["نفس", "ذات", "شخصية", "هوية", "وعي"],
            "relationships": ["علاقة", "حب", "صداقة", "أسرة", "تواصل"],
            "growth": ["تطوير", "نمو", "تعلم", "تحسن", "تقدم"],
            "wisdom": ["حكمة", "درس", "خبرة", "زمن", "حياة"],
            "action": ["فعل", "عمل", "خطوة", "قرار", "التزام"],
            "emotions": ["شعور", "عاطفة", "قلق", "سعادة", "خوف"],
            "values": ["قيمة", "مبدأ", "أخلاق", "صدق", "أمانة"]
        }
        
        for category, keywords in categories.items():
            if any(keyword in text for keyword in keywords):
                return category
        
        return "general"
    
    def _generate_action_steps_for_insight(self, insight: str) -> List[str]:
        """Generate action steps from an insight."""
        return [
            "تأمل في هذه البصيرة لمدة 5 دقائق يومياً",
            "اكتب كيف يمكن تطبيقها في حياتك",
            "شاركها مع شخص تثق به",
            "حدد خطوة صغيرة لتطبيقها هذا الأسبوع"
        ]
    
    def _generate_action_steps(self, text: str) -> List[str]:
        """Generate action steps from text."""
        return [
            "فكر في كيفية تطبيق هذا الدرس في حياتك",
            "حدد موقفاً يمكنك فيه استخدام هذه الحكمة",
            "اكتب هدفاً صغيراً مرتبطاً بهذا الدرس"
        ]
    
    def _extract_related_insights(self, text: str) -> List[str]:
        """Extract related insights from text."""
        related = []
        if "حياة" in text:
            related.append("ارتباط هذا الدرس بحياتك اليومية")
        if "مستقبل" in text:
            related.append("تأثير هذا الدرس على مستقبلك")
        return related
    
    def _generate_default_lessons(self) -> List[ExtractedLesson]:
        """Generate default lessons if none extracted."""
        default_lessons = [
            ExtractedLesson(
                id="default_1",
                category="wisdom",
                title="الحكمة من الرحلة",
                description="الحياة قصيرة، عشها كما تريد وكن صادقاً مع نفسك دائماً.",
                source="default",
                emotional_impact=0.8,
                confidence=0.9,
                action_steps=[
                    "خصص وقتاً يومياً للتأمل في حياتك",
                    "اكتب ثلاثة أشياء تشعر بالامتنان لها يومياً"
                ],
                related_insights=["التقدير للحظة الحالية"]
            ),
            ExtractedLesson(
                id="default_2",
                category="relationships",
                title="قوة العلاقات",
                description="العلاقات الإنسانية هي أعظم ثروة يمكن أن تمتلكها.",
                source="default",
                emotional_impact=0.9,
                confidence=0.9,
                action_steps=[
                    "تواصل مع شخص مهم في حياتك هذا الأسبوع",
                    "عبّر عن مشاعرك لمن تحب"
                ],
                related_insights=["الاستثمار في العلاقات"]
            ),
            ExtractedLesson(
                id="default_3",
                category="growth",
                title="النمو المستمر",
                description="التطور الحقيقي يبدأ عندما تخرج من منطقة راحتك.",
                source="default",
                emotional_impact=0.8,
                confidence=0.9,
                action_steps=[
                    "حدد مجالاً جديداً تريد تطويره",
                    "خذ خطوة صغيرة خارج منطقة راحتك اليوم"
                ],
                related_insights=["التحدي فرصة للنمو"]
            )
        ]
        return default_lessons
    
    def _extract_three_steps(
        self,
        lessons: List[ExtractedLesson],
        answers: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Extract three actionable steps from lessons."""
        steps = []
        
        # Step 1: From regrets (if any)
        regrets = self._extract_regrets(answers)
        if regrets:
            steps.append({
                "title": "تجاوز الندم وتحويله إلى حكمة",
                "description": f"تعلم من الماضي: {regrets[0][:150]}",
                "action": "اكتب رسالة لنفسك قبل 5 سنوات",
                "priority": 1,
                "category": "healing"
            })
        else:
            steps.append({
                "title": "تحديد الأولويات الحقيقية",
                "description": "حدد ما هو الأكثر أهمية في حياتك الآن",
                "action": "اكتب قائمة بالأولويات الثلاث الأهم",
                "priority": 1,
                "category": "clarity"
            })
        
        # Step 2: From goals and dreams
        goals = self._extract_goals(answers)
        if goals:
            steps.append({
                "title": "تحويل الأحلام إلى خطة عمل",
                "description": f"اعمل على تحقيق: {goals[0][:150]}",
                "action": "حدد خطوة صغيرة يمكنك فعلها هذا الأسبوع",
                "priority": 2,
                "category": "action"
            })
        else:
            steps.append({
                "title": "بناء رؤية للمستقبل",
                "description": "حدد هدفاً واحداً تريد تحقيقه في السنة القادمة",
                "action": "اكتب هدفاً قابلاً للقياس",
                "priority": 2,
                "category": "vision"
            })
        
        # Step 3: From relationships or self
        relationships = self._extract_relationships(answers)
        if relationships:
            steps.append({
                "title": "الاستثمار في العلاقات",
                "description": f"اعتنِ بعلاقاتك: {relationships[0][:150]}",
                "action": "تواصل مع شخص مهم في حياتك هذا الأسبوع",
                "priority": 3,
                "category": "connection"
            })
        else:
            steps.append({
                "title": "التواصل مع الذات الداخلية",
                "description": "خصص وقتاً للتأمل والتفكير في نفسك",
                "action": "خصص 10 دقائق يومياً للتأمل",
                "priority": 3,
                "category": "self_awareness"
            })
        
        # Add emotional context to steps
        for step in steps:
            step["emoji"] = self._get_step_emoji(step["category"])
            step["emotional_anchor"] = self._get_emotional_anchor(step["category"])
        
        return steps
    
    def _extract_regrets(self, answers: Dict[str, Any]) -> List[str]:
        """Extract regrets from answers."""
        regrets = []
        for q_id, answer in answers.items():
            if isinstance(answer, dict):
                text = answer.get("text", "")
                if "ندم" in text or "لو" in text:
                    regrets.append(text)
        return regrets
    
    def _extract_goals(self, answers: Dict[str, Any]) -> List[str]:
        """Extract goals from answers."""
        goals = []
        for q_id, answer in answers.items():
            if isinstance(answer, dict):
                text = answer.get("text", "")
                if "هدف" in text or "حلم" in text:
                    goals.append(text)
        return goals
    
    def _extract_relationships(self, answers: Dict[str, Any]) -> List[str]:
        """Extract relationship content from answers."""
        relationships = []
        for q_id, answer in answers.items():
            if isinstance(answer, dict):
                text = answer.get("text", "")
                if "علاقة" in text or "حب" in text or "أصدقاء" in text:
                    relationships.append(text)
        return relationships
    
    def _get_step_emoji(self, category: str) -> str:
        """Get emoji for step category."""
        emojis = {
            "healing": "🌿",
            "clarity": "💡",
            "action": "🚀",
            "vision": "🔭",
            "connection": "💝",
            "self_awareness": "🧘"
        }
        return emojis.get(category, "✨")
    
    def _get_emotional_anchor(self, category: str) -> str:
        """Get emotional anchor for step category."""
        anchors = {
            "healing": "التسامح مع الذات",
            "clarity": "الوضوح الداخلي",
            "action": "العزيمة والإصرار",
            "vision": "الأمل والتطلع",
            "connection": "الحب والتواصل",
            "self_awareness": "الوعي الذاتي"
        }
        return anchors.get(category, "النمو الشخصي")
    
    def _generate_commitments(self, three_steps: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generate structured commitments from steps."""
        commitments = []
        
        for step in three_steps:
            commitments.append({
                "step_title": step["title"],
                "action": step["action"],
                "timeframe": self._get_timeframe_for_step(step["priority"]),
                "category": step["category"],
                "status": "pending",
                "created_at": datetime.utcnow().isoformat()
            })
        
        return commitments
    
    def _get_timeframe_for_step(self, priority: int) -> str:
        """Get timeframe based on step priority."""
        if priority == 1:
            return "في غضون 3 أيام"
        elif priority == 2:
            return "في غضون أسبوع"
        else:
            return "في غضون أسبوعين"
    
    def _generate_integration_meditation(
        self,
        emotional_journey: Dict[str, Any],
        lessons: List[ExtractedLesson]
    ) -> str:
        """Generate personalized integration meditation."""
        # Select meditation script
        script_type = random.choice(["breath", "visualization", "grounding"])
        base_script = self._meditation_scripts.get(script_type, "")
        
        # Personalize with lesson content
        lesson_themes = [lesson.title[:20] for lesson in lessons[:3]]
        themes_text = "، ".join(lesson_themes)
        
        personalized_script = f"""
{base_script}

🌟 **دروسك في هذه الرحلة:**
{themes_text}

💫 **المشاعر التي حملتها:**
{emotional_journey.get('primary_emotion', 'التأمل')}
- الشدة: {emotional_journey.get('intensity', 0.5):.2f}

🧘 **أنت الآن جاهز للعودة:**
الحكمة معك، الدروس في قلبك، والمستقبل بين يديك.
"""
        
        return personalized_script
    
    def _generate_closure(
        self,
        persona: Dict[str, Any],
        three_steps: List[Dict[str, Any]],
        emotional_journey: Dict[str, Any]
    ) -> str:
        """Generate personalized closure message."""
        # Determine personality type
        personality_type = persona.get("stage", "general")
        
        # Get base closure template
        templates = self._closure_templates.get(
            personality_type,
            self._closure_templates["general"]
        )
        base_template = random.choice(templates)
        
        # Generate steps section
        steps_section = "\n📝 **خطواتك الثلاث للعودة:**\n"
        for i, step in enumerate(three_steps, 1):
            steps_section += f"\n{i}. {step.get('emoji', '✨')} **{step['title']}**\n"
            steps_section += f"   {step['description']}\n"
            steps_section += f"   ✅ {step['action']}\n"
        
        # Add emotional reflection
        emotion_note = self._generate_emotional_closure_note(
            emotional_journey.get("primary_emotion", "contemplation")
        )
        
        return f"""{base_template}

{steps_section}

{emotion_note}

---
*"لا نتنبأ بمستقبلك. نحن نريك ماذا يمكن أن يحدث عندما تتغير قراراتك."*

**🎯 العودة إلى الحاضر...**
"""
    
    def _generate_emotional_closure_note(self, emotion: str) -> str:
        """Generate emotional closure note."""
        notes = {
            "gratitude": "💖 احمل الامتنان معك أينما ذهبت.",
            "hope": "🌈 الأمل هو النور الذي يضيء طريقك.",
            "regret": "🕊️ الندم أصبح حكمة، والمستقبل ينتظرك.",
            "determination": "⚡ أنت أقوى مما تتصور. استمر في السعي.",
            "peace": "☮️ السلام الداخلي هو أعظم إنجاز.",
            "excitement": "🌟 الحماس هو وقود الإنجاز.",
            "contemplation": "🧘 التأمل هو باب الحكمة.",
            "nostalgia": "💭 الذكريات الجميلة تبقى في القلب."
        }
        return notes.get(emotion, "✨ رحلة العودة تبدأ الآن.")
    
    def _generate_ritual_steps(
        self,
        three_steps: List[Dict[str, Any]],
        emotional_journey: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate structured ritual steps."""
        steps = []
        
        # Define ritual phases
        phases = [
            {"phase": "farewell", "title": "الوداع", "duration": 2},
            {"phase": "reflection", "title": "التأمل", "duration": 5},
            {"phase": "extraction", "title": "استخلاص الدروس", "duration": 3},
            {"phase": "commitment", "title": "الالتزام", "duration": 4},
            {"phase": "integration", "title": "التكامل", "duration": 3},
            {"phase": "closure", "title": "الإغلاق", "duration": 2}
        ]
        
        for i, phase in enumerate(phases):
            steps.append({
                "phase": phase["phase"],
                "title": phase["title"],
                "duration_minutes": phase["duration"],
                "order": i + 1,
                "description": self._get_phase_description(phase["phase"], three_steps),
                "emotional_tone": emotional_journey.get("primary_emotion", "contemplation"),
                "is_optional": False
            })
        
        return steps
    
    def _get_phase_description(self, phase: str, steps: List[Dict[str, Any]]) -> str:
        """Get description for a ritual phase."""
        descriptions = {
            "farewell": "توديع النسخة المستقبلية وحمل الحكمة معك",
            "reflection": "التأمل في الرحلة والدروس المستفادة",
            "extraction": "استخلاص الدروس الأساسية من التجربة",
            "commitment": "الالتزام بخطوات عملية للتطبيق",
            "integration": "دمج الدروس في الحياة اليومية",
            "closure": "إغلاق الرحلة والعودة للحاضر بقوة"
        }
        return descriptions.get(phase, f"مرحلة {phase}")
    
    def _generate_summary(
        self,
        lessons: List[ExtractedLesson],
        commitments: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Generate summary of the ritual."""
        return {
            "total_lessons": len(lessons),
            "total_commitments": len(commitments),
            "primary_emotion": self._emotional_state.get("primary", "contemplation"),
            "categories": list(set(l.category for l in lessons)),
            "confidence": sum(l.confidence for l in lessons) / len(lessons) if lessons else 0.5,
            "completed_at": datetime.utcnow().isoformat()
        }
    
    def get_summary(self) -> Dict[str, Any]:
        """Get current ritual summary."""
        return {
            "lessons": [asdict(l) for l in self.extracted_lessons],
            "commitments": self.commitments,
            "phase": self.phase.value,
            "total_lessons": len(self.extracted_lessons),
            "total_commitments": len(self.commitments),
            "status": "completed" if self.phase == ReturnPhase.CLOSURE else "in_progress"
        }
    
    def reset(self) -> None:
        """Reset the ritual state."""
        self.extracted_lessons = []
        self.commitments = []
        self.phase = ReturnPhase.FAREWELL
        self._emotional_state = {}
        self._ritual_history = []
        self._logger.info("🔄 Return ritual reset")