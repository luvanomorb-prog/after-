# backend/src/analytics/recommendations.py
from typing import Dict, Any, List, Optional, Set, Tuple
from dataclasses import dataclass, field, asdict
from enum import Enum
from datetime import datetime, timedelta
import logging
import json
from collections import defaultdict, Counter
import random

logger = logging.getLogger(__name__)


class RecommendationCategory(Enum):
    """Categories of recommendations."""
    GOAL = "goal"
    FEAR = "fear"
    VALUE = "value"
    SKILL = "skill"
    HABIT = "habit"
    RELATIONSHIP = "relationship"
    CAREER = "career"
    HEALTH = "health"
    PERSONAL_GROWTH = "personal_growth"
    FINANCE = "finance"
    EDUCATION = "education"
    SOCIAL = "social"
    WELLNESS = "wellness"
    PRODUCTIVITY = "productivity"


class RecommendationPriority(Enum):
    """Priority levels for recommendations."""
    CRITICAL = 5
    HIGH = 4
    MEDIUM = 3
    LOW = 2
    OPTIONAL = 1


@dataclass
class Recommendation:
    """Data class for a single recommendation."""
    id: str
    category: str
    title: str
    description: str
    action_items: List[str]
    priority: int
    confidence: float
    reasoning: List[str]
    resources: List[Dict[str, str]]
    expected_impact: str
    time_frame: str
    tags: List[str] = field(default_factory=list)
    is_personalized: bool = True
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization."""
        return asdict(self)


@dataclass
class RecommendationContext:
    """Context data for recommendation generation."""
    user_id: str
    goals: List[Dict[str, Any]]
    fears: List[Dict[str, Any]]
    values: List[Dict[str, Any]]
    personality: Dict[str, Any]
    progress: Dict[str, Any]
    habits: List[Dict[str, Any]]
    skills: List[Dict[str, Any]]
    recent_activities: List[Dict[str, Any]]
    pain_points: List[str]
    strengths: List[str]
    interests: List[str]
    timeline: Dict[str, Any]
    
    @classmethod
    def from_user_data(cls, user_data: Dict[str, Any]) -> 'RecommendationContext':
        """Create RecommendationContext from user data."""
        return cls(
            user_id=user_data.get("user_id", "unknown"),
            goals=user_data.get("goals", []),
            fears=user_data.get("fears", []),
            values=user_data.get("values", []),
            personality=user_data.get("personality", {}),
            progress=user_data.get("progress", {}),
            habits=user_data.get("habits", []),
            skills=user_data.get("skills", []),
            recent_activities=user_data.get("recent_activities", []),
            pain_points=user_data.get("pain_points", []),
            strengths=user_data.get("strengths", []),
            interests=user_data.get("interests", []),
            timeline=user_data.get("timeline", {})
        )


class RecommendationEngine:
    """
    Advanced recommendation engine for generating personalized recommendations.
    
    Features:
    - Multi-category recommendations
    - Priority-based ranking
    - Personalization based on user context
    - Confidence scoring
    - Actionable items
    - Resource suggestions
    - Progress tracking
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the recommendation engine.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.RecommendationEngine")
        self._recommendation_history = defaultdict(list)
        self._max_recommendations = self.config.get("max_recommendations", 20)
        self._min_confidence_threshold = self.config.get("min_confidence", 0.5)
        
        # Initialize recommendation generators
        self._generators = self._initialize_generators()
    
    def _initialize_generators(self) -> Dict[str, callable]:
        """Initialize recommendation generators for each category."""
        return {
            "goal": self._generate_goal_recommendations,
            "fear": self._generate_fear_recommendations,
            "value": self._generate_value_recommendations,
            "skill": self._generate_skill_recommendations,
            "habit": self._generate_habit_recommendations,
            "relationship": self._generate_relationship_recommendations,
            "career": self._generate_career_recommendations,
            "health": self._generate_health_recommendations,
            "personal_growth": self._generate_personal_growth_recommendations,
            "finance": self._generate_finance_recommendations,
            "education": self._generate_education_recommendations,
            "social": self._generate_social_recommendations,
            "wellness": self._generate_wellness_recommendations,
            "productivity": self._generate_productivity_recommendations
        }
    
    def get_recommendations(
        self,
        user_data: Dict[str, Any],
        limit: Optional[int] = None,
        categories: Optional[List[str]] = None,
        min_priority: Optional[int] = None,
        exclude_seen: bool = True
    ) -> Dict[str, Any]:
        """
        Generate personalized recommendations.
        
        Args:
            user_data: User data dictionary
            limit: Maximum number of recommendations to return
            categories: List of categories to include
            min_priority: Minimum priority level (1-5)
            exclude_seen: Whether to exclude already seen recommendations
            
        Returns:
            Dictionary containing recommendations and metadata
        """
        try:
            # Create context from user data
            context = RecommendationContext.from_user_data(user_data)
            
            # Generate recommendations
            recommendations = self._generate_recommendations(
                context,
                categories=categories,
                min_priority=min_priority
            )
            
            # Sort by priority and confidence
            recommendations = self._rank_recommendations(recommendations)
            
            # Filter and limit
            if exclude_seen:
                recommendations = self._filter_seen_recommendations(
                    recommendations,
                    context.user_id
                )
            
            if limit:
                recommendations = recommendations[:limit]
            
            # Track recommendations
            self._track_recommendations(recommendations, context.user_id)
            
            # Generate metadata
            metadata = self._generate_metadata(recommendations, context)
            
            return {
                "success": True,
                "recommendations": [r.to_dict() for r in recommendations],
                "metadata": metadata,
                "total": len(recommendations),
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            self._logger.error(f"Error generating recommendations: {str(e)}", exc_info=True)
            return {
                "success": False,
                "error": str(e),
                "recommendations": [],
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _generate_recommendations(
        self,
        context: RecommendationContext,
        categories: Optional[List[str]] = None,
        min_priority: Optional[int] = None
    ) -> List[Recommendation]:
        """Generate recommendations using all applicable generators."""
        all_recommendations = []
        
        # Determine which generators to use
        active_categories = categories or list(self._generators.keys())
        
        for category in active_categories:
            if category in self._generators:
                try:
                    generator = self._generators[category]
                    category_recs = generator(context)
                    all_recommendations.extend(category_recs)
                    
                    self._logger.debug(
                        f"Generated {len(category_recs)} recommendations "
                        f"for category: {category}"
                    )
                except Exception as e:
                    self._logger.error(
                        f"Error generating recommendations for {category}: {str(e)}"
                    )
        
        # Filter by minimum priority
        if min_priority:
            all_recommendations = [
                r for r in all_recommendations
                if r.priority >= min_priority
            ]
        
        return all_recommendations
    
    def _rank_recommendations(
        self,
        recommendations: List[Recommendation]
    ) -> List[Recommendation]:
        """Rank recommendations by priority and confidence."""
        # Sort by priority (descending) then confidence (descending)
        return sorted(
            recommendations,
            key=lambda r: (r.priority, r.confidence),
            reverse=True
        )
    
    def _filter_seen_recommendations(
        self,
        recommendations: List[Recommendation],
        user_id: str
    ) -> List[Recommendation]:
        """Filter out recommendations already seen by the user."""
        seen_ids = self._get_seen_recommendation_ids(user_id)
        return [r for r in recommendations if r.id not in seen_ids]
    
    def _get_seen_recommendation_ids(self, user_id: str) -> Set[str]:
        """Get IDs of recommendations already seen by the user."""
        # In production, this would query a database
        return set()
    
    def _track_recommendations(
        self,
        recommendations: List[Recommendation],
        user_id: str
    ) -> None:
        """Track generated recommendations for history."""
        for rec in recommendations:
            self._recommendation_history[user_id].append({
                "id": rec.id,
                "timestamp": rec.created_at,
                "category": rec.category,
                "priority": rec.priority
            })
    
    def _generate_metadata(
        self,
        recommendations: List[Recommendation],
        context: RecommendationContext
    ) -> Dict[str, Any]:
        """Generate metadata about the recommendations."""
        if not recommendations:
            return {
                "total": 0,
                "categories": [],
                "avg_priority": 0,
                "top_categories": []
            }
        
        category_counts = Counter(r.category for r in recommendations)
        avg_priority = sum(r.priority for r in recommendations) / len(recommendations)
        
        return {
            "total": len(recommendations),
            "categories": list(category_counts.keys()),
            "avg_priority": round(avg_priority, 2),
            "top_categories": [
                cat for cat, _ in category_counts.most_common(3)
            ],
            "user_id": context.user_id,
            "user_context": {
                "goals": len(context.goals),
                "fears": len(context.fears),
                "values": len(context.values),
                "skills": len(context.skills),
                "habits": len(context.habits),
                "strengths": len(context.strengths)
            }
        }
    
    # ------------------------------------------------------------------------
    # Category-specific recommendation generators
    # ------------------------------------------------------------------------
    
    def _generate_goal_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations based on user goals."""
        recommendations = []
        
        for idx, goal in enumerate(context.goals):
            goal_desc = goal.get("description", "هدفك")
            goal_status = goal.get("status", "in_progress")
            
            if goal_status == "completed":
                continue
            
            # Generate recommendation for each goal
            rec_id = f"goal_{idx}_{datetime.utcnow().timestamp()}"
            
            if goal_status == "in_progress":
                recommendations.append(
                    Recommendation(
                        id=rec_id,
                        category=RecommendationCategory.GOAL.value,
                        title=f"تحقيق {goal_desc[:30]}",
                        description=f"لديك هدف مهم: {goal_desc}",
                        action_items=self._generate_goal_actions(goal),
                        priority=self._calculate_goal_priority(goal),
                        confidence=0.8,
                        reasoning=[
                            "هذا الهدف مهم لتطورك الشخصي",
                            "أنت بالفعل تعمل على تحقيقه",
                            "وجود خطوات واضحة يزيد فرص النجاح"
                        ],
                        resources=self._get_goal_resources(goal),
                        expected_impact="تحقيق الهدف بشكل أسرع وأكثر فعالية",
                        time_frame=goal.get("timeframe", "شهر واحد"),
                        tags=["goal", "achievement", "progress"]
                    )
                )
            elif goal_status == "not_started":
                recommendations.append(
                    Recommendation(
                        id=rec_id,
                        category=RecommendationCategory.GOAL.value,
                        title=f"بدء العمل على {goal_desc[:30]}",
                        description=f"حان الوقت لبدء تحقيق {goal_desc}",
                        action_items=[
                            "حدد موعد بدء محدد",
                            "قسم الهدف إلى مهام صغيرة",
                            "حدد أول خطوة عملية"
                        ],
                        priority=4,
                        confidence=0.7,
                        reasoning=[
                            "البدء هو أصعب خطوة",
                            "تقسيم الهدف يسهل تحقيقه"
                        ],
                        resources=[],
                        expected_impact="تحقيق تقدم ملموس نحو هدفك",
                        time_frame="الأسبوع القادم",
                        tags=["goal", "start", "action"]
                    )
                )
        
        return recommendations
    
    def _generate_fear_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations based on user fears."""
        recommendations = []
        
        for idx, fear in enumerate(context.fears):
            fear_type = fear.get("type", "خوفك")
            
            rec_id = f"fear_{idx}_{datetime.utcnow().timestamp()}"
            recommendations.append(
                Recommendation(
                    id=rec_id,
                    category=RecommendationCategory.FEAR.value,
                    title=f"التغلب على {fear_type}",
                    description=f"تعامل مع {fear_type} بطريقة صحية وفعالة",
                    action_items=self._generate_fear_actions(fear),
                    priority=self._calculate_fear_priority(fear),
                    confidence=0.75,
                    reasoning=[
                        "مواجهة المخاوف هي طريق النمو",
                        "التعامل مع الخوف يزيد الثقة بالنفس"
                    ],
                    resources=self._get_fear_resources(fear_type),
                    expected_impact="تقليل القلق وزيادة الثقة",
                    time_frame="شهرين",
                    tags=["fear", "growth", "courage"]
                )
            )
        
        return recommendations
    
    def _generate_value_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations based on user values."""
        recommendations = []
        
        for idx, value in enumerate(context.values):
            value_type = value.get("type", "قيمك")
            
            rec_id = f"value_{idx}_{datetime.utcnow().timestamp()}"
            recommendations.append(
                Recommendation(
                    id=rec_id,
                    category=RecommendationCategory.VALUE.value,
                    title=f"العيش وفقاً لـ {value_type}",
                    description=f"دمج {value_type} في حياتك اليومية",
                    action_items=self._generate_value_actions(value),
                    priority=self._calculate_value_priority(value),
                    confidence=0.8,
                    reasoning=[
                        "العيش وفق القيم يحقق الرضا الداخلي",
                        "القيم توجه قراراتك اليومية"
                    ],
                    resources=[],
                    expected_impact="حياة أكثر انسجاماً وراحة نفسية",
                    time_frame="أسبوعي",
                    tags=["values", "authenticity", "purpose"]
                )
            )
        
        return recommendations
    
    def _generate_skill_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations based on skill development."""
        recommendations = []
        
        # Identify skill gaps
        existing_skills = {s.get("name", "") for s in context.skills}
        suggested_skills = self._suggest_skills(context)
        
        for idx, skill in enumerate(suggested_skills):
            if skill in existing_skills:
                continue
            
            rec_id = f"skill_{idx}_{datetime.utcnow().timestamp()}"
            recommendations.append(
                Recommendation(
                    id=rec_id,
                    category=RecommendationCategory.SKILL.value,
                    title=f"تطوير مهارة {skill}",
                    description=f"إتقان {skill} سيساعدك في تحقيق أهدافك",
                    action_items=self._generate_skill_actions(skill),
                    priority=3,
                    confidence=0.7,
                    reasoning=[
                        f"{skill} مهارة مهمة في مسيرتك",
                        "تطوير المهارات يزيد فرص النجاح"
                    ],
                    resources=self._get_skill_resources(skill),
                    expected_impact="زيادة الكفاءة والإنتاجية",
                    time_frame="ثلاثة أشهر",
                    tags=["skill", "learning", "growth"]
                )
            )
        
        return recommendations
    
    def _generate_habit_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for habit formation."""
        recommendations = []
        
        # Suggest habits based on goals and values
        suggested_habits = self._suggest_habits(context)
        
        for idx, habit in enumerate(suggested_habits[:5]):
            rec_id = f"habit_{idx}_{datetime.utcnow().timestamp()}"
            recommendations.append(
                Recommendation(
                    id=rec_id,
                    category=RecommendationCategory.HABIT.value,
                    title=f"تبني عادة {habit['name']}",
                    description=habit.get("description", ""),
                    action_items=habit.get("action_items", []),
                    priority=3,
                    confidence=0.7,
                    reasoning=habit.get("reasoning", []),
                    resources=[],
                    expected_impact=habit.get("impact", "تحسين جودة الحياة"),
                    time_frame="شهر واحد",
                    tags=["habit", "routine", "improvement"]
                )
            )
        
        return recommendations
    
    def _generate_relationship_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for relationships."""
        recommendations = []
        
        # Analyze relationship patterns
        rec_id = f"relationship_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.RELATIONSHIP.value,
                title="تطوير العلاقات الشخصية",
                description="بناء علاقات صحية ومستدامة",
                action_items=[
                    "خصص وقتاً للتواصل مع المقربين",
                    "مارس الاستماع النشط",
                    "عبر عن مشاعرك بصدق",
                    "كن داعماً للآخرين"
                ],
                priority=3,
                confidence=0.7,
                reasoning=[
                    "العلاقات الجيدة أساس السعادة",
                    "التواصل الفعال يحسن جميع جوانب الحياة"
                ],
                resources=[
                    {"title": "فن التواصل الفعال", "url": "#"},
                    {"title": "بناء العلاقات الصحية", "url": "#"}
                ],
                expected_impact="علاقات أقوى وأكثر إشباعاً",
                time_frame="مستمر",
                tags=["relationships", "communication", "connection"]
            )
        )
        
        return recommendations
    
    def _generate_career_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for career development."""
        recommendations = []
        
        # Career recommendations based on goals and skills
        if context.goals:
            rec_id = f"career_{datetime.utcnow().timestamp()}"
            recommendations.append(
                Recommendation(
                    id=rec_id,
                    category=RecommendationCategory.CAREER.value,
                    title="تطوير المسار المهني",
                    description="خطوات عملية لتطوير حياتك المهنية",
                    action_items=[
                        "حدد أهدافك المهنية بوضوح",
                        "استثمر في تطوير مهاراتك",
                        "ابني شبكة علاقات مهنية",
                        "تابع اتجاهات السوق في مجالك"
                    ],
                    priority=4,
                    confidence=0.75,
                    reasoning=[
                        "التطوير المهني المستمر ضروري للنجاح",
                        "وجود خطة واضحة يسهل تحقيق الأهداف"
                    ],
                    resources=[
                        {"title": "دليل التطوير المهني", "url": "#"},
                        {"title": "مهارات المستقبل", "url": "#"}
                    ],
                    expected_impact="تقدم مهني ملموس وفرص أفضل",
                    time_frame="ستة أشهر",
                    tags=["career", "growth", "success"]
                )
            )
        
        return recommendations
    
    def _generate_health_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for health and wellness."""
        recommendations = []
        
        rec_id = f"health_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.HEALTH.value,
                title="تحسين الصحة العامة",
                description="عناصر أساسية لصحة أفضل",
                action_items=[
                    "مارس النشاط البدني بانتظام",
                    "حافظ على نظام غذائي متوازن",
                    "احصل على قسط كاف من النوم",
                    "اشرب كمية كافية من الماء",
                    "قلل من التوتر والضغوط"
                ],
                priority=5,
                confidence=0.85,
                reasoning=[
                    "الصحة هي أساس الإنتاجية والسعادة",
                    "العناية بالصحة تحسن جودة الحياة"
                ],
                resources=[
                    {"title": "دليل الصحة الشاملة", "url": "#"},
                    {"title": "تمارين يومية بسيطة", "url": "#"}
                ],
                expected_impact="صحة أفضل وطاقة أعلى",
                time_frame="يومي",
                tags=["health", "wellness", "fitness"]
            )
        )
        
        return recommendations
    
    def _generate_personal_growth_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for personal growth."""
        recommendations = []
        
        rec_id = f"growth_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.PERSONAL_GROWTH.value,
                title="رحلة التطور الشخصي",
                description="خطوات لتصبح نسخة أفضل من نفسك",
                action_items=[
                    "خصص وقتاً يومياً للتعلم",
                    "مارس التأمل والوعي الذاتي",
                    "اقرأ كتباً تنمي مهاراتك",
                    "اكتب يوميات تطورك",
                    "حدد أهدافاً قصيرة المدى"
                ],
                priority=4,
                confidence=0.8,
                reasoning=[
                    "التطوير الشخصي رحلة مستمرة",
                    "الاستثمار في الذات هو أفضل استثمار"
                ],
                resources=[
                    {"title": "كتب التنمية الذاتية", "url": "#"},
                    {"title": "تمارين الوعي الذاتي", "url": "#"}
                ],
                expected_impact="نمو شخصي مستمر ووعي ذاتي أعمق",
                time_frame="شهري",
                tags=["growth", "self_improvement", "mindfulness"]
            )
        )
        
        return recommendations
    
    def _generate_finance_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for financial wellness."""
        recommendations = []
        
        rec_id = f"finance_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.FINANCE.value,
                title="تحسين الصحة المالية",
                description="إدارة مالية أفضل لمستقبل آمن",
                action_items=[
                    "أعد هيكلة ميزانيتك الشهرية",
                    "حدد خطة ادخار واضحة",
                    "استثمر في تنمية مصادر دخلك",
                    "تابع نفقاتك بانتظام",
                    "تجنب الديون غير الضرورية"
                ],
                priority=3,
                confidence=0.7,
                reasoning=[
                    "الصحة المالية جزء مهم من جودة الحياة",
                    "التخطيط المالي يقلل التوتر والقلق"
                ],
                resources=[
                    {"title": "دليل التخطيط المالي", "url": "#"},
                    {"title": "نصائح للادخار", "url": "#"}
                ],
                expected_impact="استقرار مالي وتحرر من القلق",
                time_frame="ثلاثة أشهر",
                tags=["finance", "money", "savings"]
            )
        )
        
        return recommendations
    
    def _generate_education_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for education and learning."""
        recommendations = []
        
        rec_id = f"education_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.EDUCATION.value,
                title="تعلم مستمر مدى الحياة",
                description="استثمر في معرفتك وتوسيع آفاقك",
                action_items=[
                    "حدد مجالاً جديداً للتعلم",
                    "اختر دورة تدريبية مناسبة",
                    "خصص وقتاً يومياً للقراءة",
                    "طبق ما تتعلمه في حياتك"
                ],
                priority=3,
                confidence=0.75,
                reasoning=[
                    "التعلم المستمر مفتاح التطور",
                    "المعرفة تفتح أبواباً جديدة"
                ],
                resources=[
                    {"title": "منصات التعلم عبر الإنترنت", "url": "#"},
                    {"title": "كتب في مجالك المفضل", "url": "#"}
                ],
                expected_impact="معرفة أوسع وفرص أكبر",
                time_frame="شهري",
                tags=["education", "learning", "knowledge"]
            )
        )
        
        return recommendations
    
    def _generate_social_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for social life."""
        recommendations = []
        
        rec_id = f"social_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.SOCIAL.value,
                title="تعزيز الحياة الاجتماعية",
                description="بناء شبكة اجتماعية غنية وداعمة",
                action_items=[
                    "شارك في أنشطة اجتماعية جديدة",
                    "تواصل مع أصدقاء قدامى",
                    "انضم لمجموعات تشارك اهتماماتك",
                    "قدم الدعم للآخرين"
                ],
                priority=3,
                confidence=0.7,
                reasoning=[
                    "التواصل الاجتماعي يحسن الصحة النفسية",
                    "العلاقات الاجتماعية تثري الحياة"
                ],
                resources=[],
                expected_impact="حياة اجتماعية أكثر ثراءً وتنوعاً",
                time_frame="شهري",
                tags=["social", "connections", "community"]
            )
        )
        
        return recommendations
    
    def _generate_wellness_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for mental wellness."""
        recommendations = []
        
        rec_id = f"wellness_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.WELLNESS.value,
                title="العناية بالصحة النفسية",
                description="ممارسات لتحسين الصحة النفسية والعاطفية",
                action_items=[
                    "مارس التأمل واليقظة الذهنية",
                    "خصص وقتاً للاسترخاء والراحة",
                    "تحدث عن مشاعرك مع شخص تثق به",
                    "مارس الأنشطة التي تحبها",
                    "تجنب المقارنة السلبية"
                ],
                priority=4,
                confidence=0.8,
                reasoning=[
                    "الصحة النفسية مهمة بقدر الصحة الجسدية",
                    "العناية بالنفس تحسن جودة الحياة"
                ],
                resources=[
                    {"title": "تقنيات التأمل", "url": "#"},
                    {"title": "تمارين الاسترخاء", "url": "#"}
                ],
                expected_impact="صحة نفسية أفضل وراحة داخلية",
                time_frame="أسبوعي",
                tags=["wellness", "mental_health", "mindfulness"]
            )
        )
        
        return recommendations
    
    def _generate_productivity_recommendations(
        self,
        context: RecommendationContext
    ) -> List[Recommendation]:
        """Generate recommendations for productivity improvement."""
        recommendations = []
        
        rec_id = f"productivity_{datetime.utcnow().timestamp()}"
        recommendations.append(
            Recommendation(
                id=rec_id,
                category=RecommendationCategory.PRODUCTIVITY.value,
                title="زيادة الإنتاجية والتركيز",
                description="تقنيات لتحسين أدائك اليومي",
                action_items=[
                    "استخدم تقنية البومودورو",
                    "حدد أولوياتك اليومية",
                    "قلل المشتتات أثناء العمل",
                    "خذ فترات راحة منتظمة",
                    "خطط ليومك مسبقاً"
                ],
                priority=4,
                confidence=0.8,
                reasoning=[
                    "الإنتاجية العالية تحقق نتائج أفضل",
                    "تنظيم الوقت يزيد الفعالية"
                ],
                resources=[
                    {"title": "تقنيات إدارة الوقت", "url": "#"},
                    {"title": "أدوات الإنتاجية", "url": "#"}
                ],
                expected_impact="إنجاز أكبر في وقت أقل",
                time_frame="أسبوعي",
                tags=["productivity", "focus", "time_management"]
            )
        )
        
        return recommendations
    
    # ------------------------------------------------------------------------
    # Helper methods for recommendation generation
    # ------------------------------------------------------------------------
    
    def _generate_goal_actions(self, goal: Dict[str, Any]) -> List[str]:
        """Generate action items for a goal."""
        return [
            "حدد خطوة صغيرة يمكنك القيام بها اليوم",
            "ضع جدولاً زمنياً واضحاً",
            "تابع تقدمك أسبوعياً",
            "احتفل بالإنجازات الصغيرة"
        ]
    
    def _generate_fear_actions(self, fear: Dict[str, Any]) -> List[str]:
        """Generate action items for a fear."""
        return [
            "حدد مصدر الخوف بدقة",
            "واجه الخوف تدريجياً",
            "استخدم تقنيات التنفس للتهدئة",
            "اطلب الدعم عند الحاجة"
        ]
    
    def _generate_value_actions(self, value: Dict[str, Any]) -> List[str]:
        """Generate action items for a value."""
        return [
            "تأمل كيف تعكس هذه القيمة حياتك اليوم",
            "اتخذ قراراً واحداً مبنياً على هذه القيمة اليوم",
            "شارك هذه القيمة مع الآخرين"
        ]
    
    def _generate_skill_actions(self, skill: str) -> List[str]:
        """Generate action items for skill development."""
        return [
            f"ابحث عن مصادر تعلم {skill}",
            f"خصص وقتاً يومياً لممارسة {skill}",
            "طبق المهارة في مشروع عملي",
            "شارك في مجتمع متخصص بهذه المهارة"
        ]
    
    def _calculate_goal_priority(self, goal: Dict[str, Any]) -> int:
        """Calculate priority level for a goal."""
        importance = goal.get("importance", "medium")
        urgency = goal.get("urgency", "medium")
        
        importance_score = {"high": 3, "medium": 2, "low": 1}.get(importance, 2)
        urgency_score = {"high": 2, "medium": 1, "low": 0}.get(urgency, 1)
        
        total = importance_score + urgency_score
        
        if total >= 4:
            return RecommendationPriority.HIGH.value
        elif total >= 3:
            return RecommendationPriority.MEDIUM.value
        else:
            return RecommendationPriority.LOW.value
    
    def _calculate_fear_priority(self, fear: Dict[str, Any]) -> int:
        """Calculate priority level for a fear."""
        impact = fear.get("impact", "medium")
        
        if impact == "high":
            return RecommendationPriority.HIGH.value
        else:
            return RecommendationPriority.MEDIUM.value
    
    def _calculate_value_priority(self, value: Dict[str, Any]) -> int:
        """Calculate priority level for a value."""
        return RecommendationPriority.MEDIUM.value
    
    def _get_goal_resources(self, goal: Dict[str, Any]) -> List[Dict[str, str]]:
        """Get resources for a goal."""
        return [
            {"title": "خطة تحقيق الأهداف", "url": "#"},
            {"title": "نصائح للمثابرة", "url": "#"}
        ]
    
    def _get_fear_resources(self, fear_type: str) -> List[Dict[str, str]]:
        """Get resources for a fear."""
        return [
            {"title": "التغلب على المخاوف", "url": "#"},
            {"title": "تقنيات التعامل مع القلق", "url": "#"}
        ]
    
    def _get_skill_resources(self, skill: str) -> List[Dict[str, str]]:
        """Get resources for skill development."""
        return [
            {"title": f"دورة تعلم {skill}", "url": "#"},
            {"title": "موارد متقدمة", "url": "#"}
        ]
    
    def _suggest_skills(self, context: RecommendationContext) -> List[str]:
        """Suggest skills based on user context."""
        suggested = []
        
        # Suggest skills based on goals
        for goal in context.goals:
            if "technical" in goal.get("tags", []):
                suggested.extend(["Python", "JavaScript", "Data Analysis"])
            elif "creative" in goal.get("tags", []):
                suggested.extend(["Design", "Writing", "Photography"])
            elif "leadership" in goal.get("tags", []):
                suggested.extend(["Communication", "Team Management"])
        
        return list(set(suggested))[:5]
    
    def _suggest_habits(self, context: RecommendationContext) -> List[Dict[str, Any]]:
        """Suggest habits based on user context."""
        habits = [
            {
                "name": "القراءة اليومية",
                "description": "اقرأ 20 صفحة يومياً لتوسيع معرفتك",
                "action_items": ["حدد وقتاً يومياً للقراءة", "اختر كتباً تناسب اهتماماتك"],
                "reasoning": ["القراءة تنمي العقل وتوسع الآفاق"],
                "impact": "زيادة المعرفة وتحسين التركيز"
            },
            {
                "name": "ممارسة الرياضة",
                "description": "مارس التمارين الرياضية 30 دقيقة يومياً",
                "action_items": ["اختر نشاطاً تحبه", "ابدأ تدريجياً", "حدد موعداً ثابتاً"],
                "reasoning": ["الرياضة تحسن الصحة وتزيد الطاقة"],
                "impact": "لياقة بدنية وصحة أفضل"
            },
            {
                "name": "التأمل اليومي",
                "description": "خصص 10 دقائق يومياً للتأمل",
                "action_items": ["ابحث عن مكان هادئ", "استخدم تطبيق التأمل"],
                "reasoning": ["التأمل يقلل التوتر ويزيد التركيز"],
                "impact": "سلام داخلي ووعي ذاتي أعمق"
            }
        ]
        
        return habits
    
    # ------------------------------------------------------------------------
    # Public API methods
    # ------------------------------------------------------------------------
    
    def get_recommendation_by_id(self, recommendation_id: str) -> Optional[Recommendation]:
        """Get a specific recommendation by ID."""
        # In production, this would query a database
        return None
    
    def mark_recommendation_seen(self, user_id: str, recommendation_id: str) -> bool:
        """Mark a recommendation as seen by the user."""
        # In production, this would update a database
        return True
    
    def mark_recommendation_taken(self, user_id: str, recommendation_id: str) -> bool:
        """Mark a recommendation as taken/acted upon by the user."""
        # In production, this would update a database
        return True
    
    def get_recommendation_history(
        self,
        user_id: str,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Get recommendation history for a user."""
        return self._recommendation_history.get(user_id, [])[-limit:]
    
    def clear_user_history(self, user_id: str) -> None:
        """Clear recommendation history for a user."""
        if user_id in self._recommendation_history:
            self._recommendation_history[user_id] = []
    
    def get_engine_stats(self) -> Dict[str, Any]:
        """Get statistics about the recommendation engine."""
        total_generated = sum(len(h) for h in self._recommendation_history.values())
        
        return {
            "total_generators": len(self._generators),
            "total_recommendations_generated": total_generated,
            "unique_users": len(self._recommendation_history),
            "max_recommendations": self._max_recommendations,
            "min_confidence_threshold": self._min_confidence_threshold
        }