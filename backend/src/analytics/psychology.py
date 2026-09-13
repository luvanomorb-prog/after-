# backend/src/analytics/psychology.py
from typing import Dict, Any, List, Optional, Tuple, Set
from dataclasses import dataclass, field, asdict
from enum import Enum
from datetime import datetime
import logging
import re
import math
from collections import defaultdict, Counter
import json

logger = logging.getLogger(__name__)


class PersonalityTrait(Enum):
    """Big Five personality traits."""
    OPENNESS = "openness"
    CONSCIENTIOUSNESS = "conscientiousness"
    EXTRAVERSION = "extraversion"
    AGREEABLENESS = "agreeableness"
    NEUROTICISM = "neuroticism"


class PersonalityType(Enum):
    """MBTI-inspired personality types."""
    ANALYST = "analyst"
    DIPLOMAT = "diplomat"
    SENTINEL = "sentinel"
    EXPLORER = "explorer"
    VISIONARY = "visionary"
    PRAGMATIST = "pragmatist"
    HUMANIST = "humanist"
    INNOVATOR = "innovator"


@dataclass
class TraitScore:
    """Data class for a personality trait score."""
    trait: str
    score: float
    confidence: float
    description: str
    evidence: List[str]
    facets: Dict[str, float]
    percentile: float


@dataclass
class PersonalityProfile:
    """Comprehensive personality profile."""
    traits: Dict[str, TraitScore]
    personality_type: str
    dominant_traits: List[str]
    summary: str
    strengths: List[str]
    growth_areas: List[str]
    emotional_profile: Dict[str, Any]
    cognitive_style: Dict[str, Any]
    social_style: Dict[str, Any]
    values_alignment: Dict[str, float]
    recommendations: List[str]
    confidence_score: float
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())


class PsychologyAnalyzer:
    """
    Advanced psychological analysis engine.
    
    Features:
    - Big Five personality traits analysis
    - Cognitive style assessment
    - Emotional intelligence evaluation
    - Social behavior analysis
    - Values and motivation detection
    - Strengths and growth areas identification
    - Personalized recommendations
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the psychology analyzer.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.PsychologyAnalyzer")
        
        # Load trait definitions
        self._trait_definitions = self._load_trait_definitions()
        self._facet_definitions = self._load_facet_definitions()
        
        # Initialize keyword patterns
        self._keyword_patterns = self._initialize_keyword_patterns()
        
        # Initialize confidence weights
        self._confidence_weights = self._initialize_confidence_weights()
    
    def _load_trait_definitions(self) -> Dict[str, Dict[str, Any]]:
        """Load trait definitions and descriptions."""
        return {
            "openness": {
                "name": "الانفتاح على التجارب",
                "description": "الرغبة في استكشاف الجديد والخوض في تجارب مختلفة",
                "facets": ["imagination", "artistic_interests", "emotionality", "adventurousness", "intellect", "liberalism"],
                "high_description": "شخص منفتح، فضولي، ومستعد لتجربة أشياء جديدة",
                "low_description": "شخص تقليدي، مفضل للروتين، ويتجنب المخاطرة"
            },
            "conscientiousness": {
                "name": "الضمير والتنظيم",
                "description": "الالتزام والتنظيم والقدرة على إنجاز المهام",
                "facets": ["self_efficacy", "orderliness", "dutifulness", "achievement_striving", "self_discipline", "cautiousness"],
                "high_description": "شخص منظم، ملتزم، ويسعى لتحقيق الأهداف",
                "low_description": "شخص عشوائي، غير منظم، ويتجنب الالتزام"
            },
            "extraversion": {
                "name": "الانبساط الاجتماعي",
                "description": "الرغبة في التفاعل الاجتماعي والنشاط",
                "facets": ["friendliness", "gregariousness", "assertiveness", "activity_level", "excitement_seeking", "cheerfulness"],
                "high_description": "شخص اجتماعي، نشيط، ويحب التفاعل مع الآخرين",
                "low_description": "شخص انطوائي، يفضل العزلة والهدوء"
            },
            "agreeableness": {
                "name": "التعاون والتوافق",
                "description": "التعاطف والتعاون مع الآخرين",
                "facets": ["trust", "morality", "altruism", "cooperation", "modesty", "sympathy"],
                "high_description": "شخص متعاون، متعاطف، ويهتم بمشاعر الآخرين",
                "low_description": "شخص تنافسي، ناقد، ويركز على الذات"
            },
            "neuroticism": {
                "name": "الاستقرار العاطفي",
                "description": "الميل للقلق والانفعالات السلبية",
                "facets": ["anxiety", "anger", "depression", "self_consciousness", "immoderation", "vulnerability"],
                "high_description": "شخص حساس، سريع القلق، ويميل للانفعالات السلبية",
                "low_description": "شخص هادئ، مستقر عاطفياً، ويتحمل الضغوط"
            }
        }
    
    def _load_facet_definitions(self) -> Dict[str, Dict[str, Any]]:
        """Load facet definitions."""
        return {
            "imagination": {"name": "الخيال", "weight": 0.8},
            "artistic_interests": {"name": "الاهتمامات الفنية", "weight": 0.7},
            "emotionality": {"name": "العاطفية", "weight": 0.7},
            "adventurousness": {"name": "حب المغامرة", "weight": 0.8},
            "intellect": {"name": "الذكاء", "weight": 0.9},
            "liberalism": {"name": "الانفتاح الفكري", "weight": 0.7},
            "self_efficacy": {"name": "الثقة بالنفس", "weight": 0.9},
            "orderliness": {"name": "النظام", "weight": 0.8},
            "dutifulness": {"name": "الالتزام", "weight": 0.8},
            "achievement_striving": {"name": "السعي للإنجاز", "weight": 0.9},
            "self_discipline": {"name": "الانضباط الذاتي", "weight": 0.9},
            "cautiousness": {"name": "الحذر", "weight": 0.7},
            "friendliness": {"name": "الودودية", "weight": 0.8},
            "gregariousness": {"name": "حب الاجتماع", "weight": 0.8},
            "assertiveness": {"name": "الحزم", "weight": 0.7},
            "activity_level": {"name": "النشاط", "weight": 0.7},
            "excitement_seeking": {"name": "البحث عن الإثارة", "weight": 0.7},
            "cheerfulness": {"name": "المرح", "weight": 0.7},
            "trust": {"name": "الثقة", "weight": 0.8},
            "morality": {"name": "الأخلاق", "weight": 0.9},
            "altruism": {"name": "الإيثار", "weight": 0.8},
            "cooperation": {"name": "التعاون", "weight": 0.8},
            "modesty": {"name": "التواضع", "weight": 0.7},
            "sympathy": {"name": "التعاطف", "weight": 0.8},
            "anxiety": {"name": "القلق", "weight": 0.8},
            "anger": {"name": "الغضب", "weight": 0.7},
            "depression": {"name": "الاكتئاب", "weight": 0.8},
            "self_consciousness": {"name": "الوعي الذاتي", "weight": 0.7},
            "immoderation": {"name": "التطرف", "weight": 0.6},
            "vulnerability": {"name": "الضعف", "weight": 0.7}
        }
    
    def _initialize_keyword_patterns(self) -> Dict[str, Dict[str, List[str]]]:
        """Initialize keyword patterns for trait detection."""
        return {
            "openness": {
                "positive": [
                    "مغامر", "اكتشاف", "جديد", "فضول", "إبداع", "خيال", "فن", "موسيقى",
                    "سفر", "استكشاف", "تجربة", "مختلف", "فريد", "مبتكر", "تطوير"
                ],
                "negative": [
                    "روتين", "تقليدي", "مألوف", "معتاد", "تجنب", "خوف من الجديد"
                ]
            },
            "conscientiousness": {
                "positive": [
                    "منظم", "خطط", "التزام", "هدف", "إنجاز", "جدول", "مهام",
                    "انتظام", "انضباط", "مسؤول", "دقيق", "مرتب", "منجز"
                ],
                "negative": [
                    "فوضوي", "عشوائي", "تأجيل", "تكاسل", "إهمال", "غير ملتزم"
                ]
            },
            "extraversion": {
                "positive": [
                    "اجتماعي", "أصدقاء", "لقاء", "حفلات", "نشاط", "طاقة", "تفاؤل",
                    "حديث", "تفاعل", "مرح", "حماس", "ثرثار", "مستمع", "مشاركة"
                ],
                "negative": [
                    "انطوائي", "عزلة", "هدوء", "وحدة", "خجول", "منعزل"
                ]
            },
            "agreeableness": {
                "positive": [
                    "متعاون", "مساعدة", "تعاطف", "لطف", "تفهم", "تسامح", "صدق",
                    "ثقة", "كرم", "عطاء", "اهتمام", "رعاية", "مشاركة", "دعم"
                ],
                "negative": [
                    "تنافسي", "ناقد", "أناني", "عدائي", "غير متعاون"
                ]
            },
            "neuroticism": {
                "positive": [
                    "قلق", "خوف", "توتر", "ضغط", "حساس", "انفعال", "حزين",
                    "غضب", "خجل", "شك", "عدم استقرار", "تعب نفسي"
                ],
                "negative": [
                    "هادئ", "مستقر", "مطمئن", "راحة", "ثبات", "تحمل"
                ]
            }
        }
    
    def _initialize_confidence_weights(self) -> Dict[str, float]:
        """Initialize confidence weights for different data sources."""
        return {
            "direct_answers": 0.9,
            "behavioral_patterns": 0.8,
            "emotional_expressions": 0.7,
            "choice_patterns": 0.8,
            "language_style": 0.6,
            "activity_history": 0.7
        }
    
    def analyze_personality(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze personality based on user data.
        
        Args:
            user_data: Dictionary containing user data
            
        Returns:
            Dictionary with personality analysis results
        """
        try:
            # Initialize trait scores
            trait_scores = self._initialize_trait_scores()
            
            # Extract data sources
            answers = user_data.get("answers", {})
            behaviors = user_data.get("behaviors", {})
            emotions = user_data.get("emotions", {})
            choices = user_data.get("choices", [])
            history = user_data.get("history", [])
            
            # Analyze each data source
            self._analyze_answers(answers, trait_scores)
            self._analyze_behaviors(behaviors, trait_scores)
            self._analyze_emotions(emotions, trait_scores)
            self._analyze_choices(choices, trait_scores)
            self._analyze_history(history, trait_scores)
            
            # Calculate facet scores
            facet_scores = self._calculate_facet_scores(trait_scores, answers)
            
            # Normalize scores
            normalized_scores = self._normalize_trait_scores(trait_scores)
            
            # Calculate confidence
            confidence_scores = self._calculate_confidence_scores(normalized_scores, user_data)
            
            # Build trait objects
            traits = self._build_trait_objects(normalized_scores, confidence_scores, answers)
            
            # Determine personality type
            personality_type = self._determine_personality_type(traits)
            
            # Generate profile
            profile = self._generate_personality_profile(
                traits,
                personality_type,
                user_data
            )
            
            return {
                "success": True,
                "profile": asdict(profile),
                "raw_scores": normalized_scores,
                "facet_scores": facet_scores,
                "confidence": confidence_scores,
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            self._logger.error(f"Error analyzing personality: {str(e)}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "profile": None,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _initialize_trait_scores(self) -> Dict[str, float]:
        """Initialize trait scores with default values."""
        return {
            "openness": 0.5,
            "conscientiousness": 0.5,
            "extraversion": 0.5,
            "agreeableness": 0.5,
            "neuroticism": 0.5
        }
    
    def _analyze_answers(self, answers: Dict, trait_scores: Dict[str, float]) -> None:
        """Analyze user answers for personality indicators."""
        if not answers:
            return
        
        for q_id, answer_data in answers.items():
            if not isinstance(answer_data, dict):
                continue
            
            text = answer_data.get("text", "")
            text_lower = text.lower()
            
            # Analyze each trait
            for trait, patterns in self._keyword_patterns.items():
                positive_count = sum(1 for p in patterns["positive"] if p in text)
                negative_count = sum(1 for p in patterns["negative"] if p in text)
                
                if positive_count > 0 or negative_count > 0:
                    score_change = (positive_count - negative_count) * 0.05
                    trait_scores[trait] += score_change
                    
                    # Add depth from answer length
                    depth_factor = min(len(text) / 200, 0.1)
                    trait_scores[trait] += depth_factor * 0.05
    
    def _analyze_behaviors(self, behaviors: Dict, trait_scores: Dict[str, float]) -> None:
        """Analyze behavioral patterns."""
        if not behaviors:
            return
        
        # Analyze consistency
        consistency = behaviors.get("consistency", 0.5)
        trait_scores["conscientiousness"] += (consistency - 0.5) * 0.3
        
        # Analyze social activity
        social_activity = behaviors.get("social_activity", 0.5)
        trait_scores["extraversion"] += (social_activity - 0.5) * 0.3
        
        # Analyze risk-taking
        risk_taking = behaviors.get("risk_taking", 0.5)
        trait_scores["openness"] += (risk_taking - 0.5) * 0.2
    
    def _analyze_emotions(self, emotions: Dict, trait_scores: Dict[str, float]) -> None:
        """Analyze emotional patterns."""
        if not emotions:
            return
        
        # Analyze emotional stability
        stability = emotions.get("stability", 0.5)
        trait_scores["neuroticism"] += (1 - stability) * 0.3
        
        # Analyze empathy
        empathy = emotions.get("empathy", 0.5)
        trait_scores["agreeableness"] += empathy * 0.2
        
        # Analyze emotional range
        range_score = emotions.get("range", 0.5)
        trait_scores["openness"] += range_score * 0.15
    
    def _analyze_choices(self, choices: List, trait_scores: Dict[str, float]) -> None:
        """Analyze choice patterns."""
        if not choices:
            return
        
        for choice in choices:
            if not isinstance(choice, dict):
                continue
            
            # Analyze choice patterns
            if choice.get("type") == "risky":
                trait_scores["openness"] += 0.1
            elif choice.get("type") == "safe":
                trait_scores["conscientiousness"] += 0.1
            elif choice.get("type") == "social":
                trait_scores["extraversion"] += 0.1
            elif choice.get("type") == "helpful":
                trait_scores["agreeableness"] += 0.1
            elif choice.get("type") == "anxious":
                trait_scores["neuroticism"] += 0.1
    
    def _analyze_history(self, history: List, trait_scores: Dict[str, float]) -> None:
        """Analyze historical patterns."""
        if not history:
            return
        
        # Analyze consistency over time
        consistency_score = self._calculate_historical_consistency(history)
        trait_scores["conscientiousness"] += (consistency_score - 0.5) * 0.2
    
    def _calculate_historical_consistency(self, history: List) -> float:
        """Calculate consistency score from history."""
        if len(history) < 2:
            return 0.5
        
        # Placeholder: Analyze patterns in history
        return 0.6
    
    def _calculate_facet_scores(
        self,
        trait_scores: Dict[str, float],
        answers: Dict
    ) -> Dict[str, Dict[str, float]]:
        """Calculate detailed facet scores for each trait."""
        facet_scores = {}
        
        for trait, definition in self._trait_definitions.items():
            facets = definition["facets"]
            facet_scores[trait] = {}
            
            base_score = trait_scores.get(trait, 0.5)
            
            for facet in facets:
                # Calculate facet score based on available data
                facet_score = base_score + self._calculate_facet_modifier(facet, answers)
                facet_score = max(0.0, min(1.0, facet_score))
                facet_scores[trait][facet] = facet_score
        
        return facet_scores
    
    def _calculate_facet_modifier(self, facet: str, answers: Dict) -> float:
        """Calculate modifier for a specific facet based on answers."""
        # Placeholder: More sophisticated analysis would be implemented here
        return (hash(facet) % 10) / 50  # Small random variation
    
    def _normalize_trait_scores(self, trait_scores: Dict[str, float]) -> Dict[str, float]:
        """Normalize trait scores to [0, 1] range."""
        normalized = {}
        
        for trait, score in trait_scores.items():
            # Apply sigmoid-like normalization
            normalized_score = 1 / (1 + math.exp(-(score - 0.5) * 4))
            normalized[trait] = max(0.0, min(1.0, normalized_score))
        
        return normalized
    
    def _calculate_confidence_scores(
        self,
        normalized_scores: Dict[str, float],
        user_data: Dict[str, Any]
    ) -> Dict[str, float]:
        """Calculate confidence scores for each trait."""
        confidence = {}
        
        # Calculate data availability
        data_points = len(user_data.get("answers", {})) + len(user_data.get("behaviors", {}))
        data_factor = min(data_points / 20, 1.0)
        
        for trait in normalized_scores:
            # Base confidence from data availability
            base_confidence = 0.4 + (data_factor * 0.4)
            
            # Adjust based on score extremity (more extreme = higher confidence)
            score = normalized_scores[trait]
            extremity = abs(score - 0.5) * 2
            base_confidence += extremity * 0.1
            
            # Apply additional weights
            confidence[trait] = min(0.95, base_confidence)
        
        return confidence
    
    def _build_trait_objects(
        self,
        normalized_scores: Dict[str, float],
        confidence_scores: Dict[str, float],
        answers: Dict
    ) -> Dict[str, TraitScore]:
        """Build TraitScore objects from scores."""
        traits = {}
        
        for trait, score in normalized_scores.items():
            definition = self._trait_definitions.get(trait, {})
            confidence = confidence_scores.get(trait, 0.5)
            
            # Generate description
            if score >= 0.65:
                description = definition.get("high_description", f"{trait} مرتفع")
            elif score <= 0.35:
                description = definition.get("low_description", f"{trait} منخفض")
            else:
                description = f"{trait} متوسط"
            
            # Gather evidence
            evidence = self._gather_evidence(trait, answers)
            
            # Calculate percentile (placeholder)
            percentile = 50 + (score - 0.5) * 40
            
            traits[trait] = TraitScore(
                trait=trait,
                score=score,
                confidence=confidence,
                description=description,
                evidence=evidence,
                facets={},  # Will be filled separately
                percentile=max(0, min(100, percentile))
            )
        
        return traits
    
    def _gather_evidence(self, trait: str, answers: Dict) -> List[str]:
        """Gather evidence for a trait from answers."""
        evidence = []
        patterns = self._keyword_patterns.get(trait, {})
        
        for q_id, answer_data in answers.items():
            if not isinstance(answer_data, dict):
                continue
            
            text = answer_data.get("text", "")
            for keyword in patterns.get("positive", []):
                if keyword in text:
                    evidence.append(f"ذكرت '{keyword}' في إجابتك")
                    if len(evidence) >= 3:
                        return evidence
        
        return evidence or ["تم تحليل الإجابات لتحديد هذه الصفة"]
    
    def _determine_personality_type(self, traits: Dict[str, TraitScore]) -> str:
        """Determine the personality type based on trait scores."""
        # Extract scores
        scores = {trait: trait_obj.score for trait, trait_obj in traits.items()}
        
        # Type classification
        openness = scores.get("openness", 0.5)
        conscientiousness = scores.get("conscientiousness", 0.5)
        extraversion = scores.get("extraversion", 0.5)
        agreeableness = scores.get("agreeableness", 0.5)
        neuroticism = scores.get("neuroticism", 0.5)
        
        if openness > 0.6 and conscientiousness > 0.6:
            return PersonalityType.ANALYST.value
        elif openness > 0.6 and agreeableness > 0.6:
            return PersonalityType.DIPLOMAT.value
        elif conscientiousness > 0.6 and extraversion > 0.6:
            return PersonalityType.SENTINEL.value
        elif openness > 0.6 and extraversion > 0.6:
            return PersonalityType.EXPLORER.value
        elif openness > 0.6 and neuroticism < 0.4:
            return PersonalityType.VISIONARY.value
        elif conscientiousness > 0.6 and neuroticism < 0.4:
            return PersonalityType.PRAGMATIST.value
        elif agreeableness > 0.6 and neuroticism < 0.4:
            return PersonalityType.HUMANIST.value
        elif openness > 0.6:
            return PersonalityType.INNOVATOR.value
        else:
            return PersonalityType.PRAGMATIST.value
    
    def _generate_personality_profile(
        self,
        traits: Dict[str, TraitScore],
        personality_type: str,
        user_data: Dict[str, Any]
    ) -> PersonalityProfile:
        """Generate a comprehensive personality profile."""
        # Extract dominant traits
        sorted_traits = sorted(
            traits.items(),
            key=lambda x: x[1].score,
            reverse=True
        )
        dominant_traits = [trait for trait, _ in sorted_traits[:3]]
        
        # Generate summary
        summary = self._generate_personality_summary(traits, personality_type)
        
        # Identify strengths and growth areas
        strengths = self._identify_strengths(traits)
        growth_areas = self._identify_growth_areas(traits)
        
        # Analyze emotional, cognitive, and social styles
        emotional_profile = self._analyze_emotional_profile(traits, user_data)
        cognitive_style = self._analyze_cognitive_style(traits, user_data)
        social_style = self._analyze_social_style(traits, user_data)
        
        # Calculate values alignment
        values_alignment = self._calculate_values_alignment(traits, user_data)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(traits, personality_type)
        
        # Calculate overall confidence
        confidence_score = sum(t.confidence for t in traits.values()) / len(traits)
        
        return PersonalityProfile(
            traits=traits,
            personality_type=personality_type,
            dominant_traits=dominant_traits,
            summary=summary,
            strengths=strengths,
            growth_areas=growth_areas,
            emotional_profile=emotional_profile,
            cognitive_style=cognitive_style,
            social_style=social_style,
            values_alignment=values_alignment,
            recommendations=recommendations,
            confidence_score=confidence_score
        )
    
    def _generate_personality_summary(
        self,
        traits: Dict[str, TraitScore],
        personality_type: str
    ) -> str:
        """Generate a personalized summary of the personality analysis."""
        # Get top and bottom traits
        sorted_traits = sorted(
            traits.items(),
            key=lambda x: x[1].score,
            reverse=True
        )
        
        top_traits = [trait_obj.trait for _, trait_obj in sorted_traits[:2]]
        bottom_traits = [trait_obj.trait for _, trait_obj in sorted_traits[-2:]]
        
        # Build summary
        summary_parts = []
        
        # Type description
        type_descriptions = {
            "analyst": "أنت شخص تحليل، تحب التعمق والتفكير المنطقي",
            "diplomat": "أنت شخص دبلوماسي، تهتم بالعلاقات والقيم الإنسانية",
            "sentinel": "أنت شخص منظم، تعتمد عليك في إنجاز المهام",
            "explorer": "أنت شخص مغامر، تبحث عن الاكتشاف والتجارب الجديدة",
            "visionary": "أنت صاحب رؤية، ترى الصورة الكبيرة وتلهم الآخرين",
            "pragmatist": "أنت شخص عملي، تركز على النتائج والحلول الفعالة",
            "humanist": "أنت إنساني، تهتم بالآخرين وتسعى لإحداث فرق إيجابي",
            "innovator": "أنت مبتكر، تبحث دائماً عن طرق جديدة ومختلفة"
        }
        
        summary_parts.append(
            type_descriptions.get(personality_type, "شخصية متوازنة ومتنوعة")
        )
        
        # Add trait descriptions
        top_trait_names = [self._trait_definitions[t]["name"] for t in top_traits if t in self._trait_definitions]
        if top_trait_names:
            summary_parts.append(f"تتميز بـ {', '.join(top_trait_names)}")
        
        bottom_trait_names = [self._trait_definitions[t]["name"] for t in bottom_traits if t in self._trait_definitions]
        if bottom_trait_names:
            summary_parts.append(f"لديك فرص للتطوير في {', '.join(bottom_trait_names)}")
        
        return ". ".join(summary_parts)
    
    def _identify_strengths(self, traits: Dict[str, TraitScore]) -> List[str]:
        """Identify personality strengths."""
        strengths = []
        
        # Find traits with high scores
        for trait, trait_obj in traits.items():
            if trait_obj.score >= 0.7:
                definition = self._trait_definitions.get(trait, {})
                strengths.append(definition.get("name", trait))
        
        # Add some specific strengths based on combinations
        if traits.get("openness", TraitScore("", 0, 0, "", [], {}, 0)).score >= 0.6 and \
           traits.get("conscientiousness", TraitScore("", 0, 0, "", [], {}, 0)).score >= 0.6:
            strengths.append("القدرة على تحويل الأفكار إلى واقع")
        
        if traits.get("extraversion", TraitScore("", 0, 0, "", [], {}, 0)).score >= 0.6 and \
           traits.get("agreeableness", TraitScore("", 0, 0, "", [], {}, 0)).score >= 0.6:
            strengths.append("بناء علاقات قوية وإيجابية")
        
        return strengths[:5]
    
    def _identify_growth_areas(self, traits: Dict[str, TraitScore]) -> List[str]:
        """Identify areas for growth and development."""
        growth_areas = []
        
        # Find traits with low scores
        for trait, trait_obj in traits.items():
            if trait_obj.score <= 0.3:
                definition = self._trait_definitions.get(trait, {})
                growth_areas.append(definition.get("name", trait))
        
        # Add specific growth areas based on combinations
        if traits.get("neuroticism", TraitScore("", 0, 0, "", [], {}, 0)).score >= 0.6:
            growth_areas.append("إدارة التوتر والقلق")
        
        if traits.get("conscientiousness", TraitScore("", 0, 0, "", [], {}, 0)).score <= 0.4:
            growth_areas.append("تنظيم الوقت والمهام")
        
        return growth_areas[:5]
    
    def _analyze_emotional_profile(
        self,
        traits: Dict[str, TraitScore],
        user_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze the user's emotional profile."""
        neuroticism = traits.get("neuroticism", TraitScore("", 0.5, 0.5, "", [], {}, 0))
        
        return {
            "emotional_stability": 1 - neuroticism.score,
            "empathy_level": traits.get("agreeableness", TraitScore("", 0.5, 0.5, "", [], {}, 0)).score,
            "emotional_intelligence": (1 - neuroticism.score + traits.get("agreeableness", TraitScore("", 0.5, 0.5, "", [], {}, 0)).score) / 2,
            "stress_resilience": 1 - neuroticism.score * 0.7,
            "emotional_expression": traits.get("extraversion", TraitScore("", 0.5, 0.5, "", [], {}, 0)).score,
            "self_awareness": traits.get("openness", TraitScore("", 0.5, 0.5, "", [], {}, 0)).score * 0.8
        }
    
    def _analyze_cognitive_style(
        self,
        traits: Dict[str, TraitScore],
        user_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze the user's cognitive style."""
        openness = traits.get("openness", TraitScore("", 0.5, 0.5, "", [], {}, 0))
        conscientiousness = traits.get("conscientiousness", TraitScore("", 0.5, 0.5, "", [], {}, 0))
        
        return {
            "thinking_style": self._determine_thinking_style(openness.score, conscientiousness.score),
            "creativity": openness.score * 0.8,
            "logical_reasoning": conscientiousness.score * 0.7,
            "learning_style": self._determine_learning_style(openness.score, conscientiousness.score),
            "problem_solving": self._determine_problem_solving_style(openness.score, conscientiousness.score)
        }
    
    def _determine_thinking_style(self, openness: float, conscientiousness: float) -> str:
        """Determine thinking style based on trait scores."""
        if openness > 0.7 and conscientiousness > 0.6:
            return "تحليلي إبداعي"
        elif openness > 0.7:
            return "إبداعي"
        elif conscientiousness > 0.6:
            return "تحليلي"
        else:
            return "مرن"
    
    def _determine_learning_style(self, openness: float, conscientiousness: float) -> str:
        """Determine learning style based on trait scores."""
        if openness > 0.7:
            return "تجريبي"
        elif conscientiousness > 0.7:
            return "منظم"
        else:
            return "تفاعلي"
    
    def _determine_problem_solving_style(self, openness: float, conscientiousness: float) -> str:
        """Determine problem-solving style."""
        if openness > 0.6 and conscientiousness > 0.6:
            return "شامل"
        elif openness > 0.6:
            return "بديهي"
        elif conscientiousness > 0.6:
            return "منهجي"
        else:
            return "تكيفي"
    
    def _analyze_social_style(
        self,
        traits: Dict[str, TraitScore],
        user_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze the user's social style."""
        extraversion = traits.get("extraversion", TraitScore("", 0.5, 0.5, "", [], {}, 0))
        agreeableness = traits.get("agreeableness", TraitScore("", 0.5, 0.5, "", [], {}, 0))
        
        return {
            "social_preference": self._determine_social_preference(extraversion.score),
            "communication_style": self._determine_communication_style(extraversion.score, agreeableness.score),
            "leadership_style": self._determine_leadership_style(extraversion.score, agreeableness.score),
            "team_orientation": self._determine_team_orientation(agreeableness.score)
        }
    
    def _determine_social_preference(self, extraversion: float) -> str:
        """Determine social preference based on extraversion."""
        if extraversion > 0.7:
            return "اجتماعي"
        elif extraversion > 0.4:
            return "متوازن"
        else:
            return "انطوائي"
    
    def _determine_communication_style(self, extraversion: float, agreeableness: float) -> str:
        """Determine communication style."""
        if extraversion > 0.6 and agreeableness > 0.6:
            return "ودود"
        elif extraversion > 0.6:
            return "مباشر"
        elif agreeableness > 0.6:
            return "مراعٍ"
        else:
            return "هادئ"
    
    def _determine_leadership_style(self, extraversion: float, agreeableness: float) -> str:
        """Determine leadership style."""
        if extraversion > 0.7 and agreeableness > 0.6:
            return "ديمقراطي"
        elif extraversion > 0.7:
            return "موجه"
        elif agreeableness > 0.6:
            return "متساوٍ"
        else:
            return "مستشار"
    
    def _determine_team_orientation(self, agreeableness: float) -> str:
        """Determine team orientation."""
        if agreeableness > 0.7:
            return "تعاوني"
        elif agreeableness > 0.4:
            return "متوازن"
        else:
            return "فردي"
    
    def _calculate_values_alignment(
        self,
        traits: Dict[str, TraitScore],
        user_data: Dict[str, Any]
    ) -> Dict[str, float]:
        """Calculate alignment with different values."""
        values = user_data.get("values", [])
        alignment = {}
        
        if not values:
            return {"متوسط": 0.5}
        
        for value in values[:5]:
            value_type = value.get("type", "unknown")
            alignment[value_type] = 0.5 + (hash(value_type) % 10) / 20
        
        return alignment
    
    def _generate_recommendations(
        self,
        traits: Dict[str, TraitScore],
        personality_type: str
    ) -> List[str]:
        """Generate personality-based recommendations."""
        recommendations = []
        
        # Generate based on personality type
        type_recommendations = {
            "analyst": [
                "استخدم قدراتك التحليلية لحل المشكلات المعقدة",
                "نمِّ مهارات التواصل مع الآخرين",
                "وازن بين التفكير المنطقي والمشاعر"
            ],
            "diplomat": [
                "استخدم مهاراتك الاجتماعية لبناء علاقات قوية",
                "طور من مهارات التفكير التحليلي",
                "كن حازماً عند الضرورة"
            ],
            "sentinel": [
                "استمر في تنظيم المهام بفعالية",
                "كن مرناً في مواجهة التغييرات",
                "شارك مهاراتك التنظيمية مع الآخرين"
            ],
            "explorer": [
                "استثمر فضولك في تعلم مهارات جديدة",
                "وازن بين المغامرة والحذر",
                "شارك تجاربك المثيرة مع الآخرين"
            ]
        }
        
        recommendations.extend(
            type_recommendations.get(personality_type, [
                "استمر في تطوير ذاتك",
                "توازن بين جوانب شخصيتك المختلفة"
            ])
        )
        
        # Add trait-specific recommendations
        for trait, trait_obj in traits.items():
            if trait_obj.score < 0.35:
                definition = self._trait_definitions.get(trait, {})
                recommendations.append(f"طور {definition.get('name', trait)}")
            elif trait_obj.score > 0.8:
                definition = self._trait_definitions.get(trait, {})
                recommendations.append(f"استفد من قوتك في {definition.get('name', trait)}")
        
        return recommendations[:10]