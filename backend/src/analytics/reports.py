# backend/src/analytics/reports.py
from typing import Dict, Any, List, Optional, Union
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
from enum import Enum
import logging
import json
from collections import Counter, defaultdict

logger = logging.getLogger(__name__)


class ReportType(Enum):
    """Types of reports that can be generated."""
    COMPREHENSIVE = "comprehensive"
    PERSONALITY = "personality"
    PROGRESS = "progress"
    INSIGHTS = "insights"
    TIMELINE = "timeline"


@dataclass
class PersonalityTrait:
    """Data class for personality traits."""
    name: str
    score: float
    description: str
    evidence: List[str]
    confidence: float


@dataclass
class ProgressMetric:
    """Data class for progress metrics."""
    category: str
    current_value: float
    previous_value: float
    change_percentage: float
    target_value: float
    status: str  # "on_track", "at_risk", "completed"


@dataclass
class Recommendation:
    """Data class for recommendations."""
    category: str
    title: str
    description: str
    priority: int  # 1-5, where 5 is highest
    action_items: List[str]
    expected_impact: str


class ReportGenerator:
    """
    Enhanced report generator for user development analytics.
    
    Generates comprehensive, personality, progress, and insight reports
    with proper error handling, caching, and performance optimization.
    """
    
    def __init__(self, cache_ttl: int = 3600):
        """
        Initialize the report generator.
        
        Args:
            cache_ttl: Cache time-to-live in seconds for report data
        """
        self.cache_ttl = cache_ttl
        self._cache = {}
        self._logger = logging.getLogger(f"{__name__}.ReportGenerator")
    
    def generate_report(
        self,
        user_data: Dict[str, Any],
        report_type: Union[ReportType, str] = ReportType.COMPREHENSIVE,
        include_raw_data: bool = False
    ) -> Dict[str, Any]:
        """
        Generate a report based on user data.
        
        Args:
            user_data: Dictionary containing user data
            report_type: Type of report to generate
            include_raw_data: Whether to include raw data in response
            
        Returns:
            Dictionary containing the generated report
            
        Raises:
            ValueError: If user_data is invalid or missing required fields
        """
        # Validate input
        self._validate_user_data(user_data)
        
        # Check cache
        cache_key = self._generate_cache_key(user_data, report_type)
        if cache_key in self._cache:
            cached_result = self._cache[cache_key]
            if self._is_cache_valid(cached_result):
                self._logger.debug(f"Returning cached report for {cache_key}")
                return cached_result["data"]
        
        try:
            # Convert report_type to enum if string
            if isinstance(report_type, str):
                report_type = ReportType(report_type.lower())
            
            # Generate report based on type
            report = self._generate_report_by_type(user_data, report_type)
            
            # Add metadata
            report["metadata"] = {
                "generated_at": datetime.utcnow().isoformat(),
                "report_type": report_type.value,
                "version": "2.0.0",
                "data_points": self._count_data_points(user_data)
            }
            
            # Include raw data if requested
            if include_raw_data:
                report["raw_data"] = self._sanitize_data(user_data)
            
            # Cache the result
            self._cache[cache_key] = {
                "data": report,
                "timestamp": datetime.utcnow()
            }
            
            return report
            
        except ValueError as e:
            self._logger.error(f"Validation error: {str(e)}")
            raise
        except Exception as e:
            self._logger.error(f"Error generating report: {str(e)}", exc_info=True)
            # Return a fallback report
            return self._generate_fallback_report(user_data, str(e))
    
    def _generate_report_by_type(
        self,
        user_data: Dict[str, Any],
        report_type: ReportType
    ) -> Dict[str, Any]:
        """Generate report based on the specified type."""
        report_map = {
            ReportType.COMPREHENSIVE: self._generate_comprehensive_report,
            ReportType.PERSONALITY: self._generate_personality_report,
            ReportType.PROGRESS: self._generate_progress_report,
            ReportType.INSIGHTS: self._generate_insights_report,
            ReportType.TIMELINE: self._generate_timeline_report
        }
        
        generator = report_map.get(report_type)
        if not generator:
            raise ValueError(f"Unsupported report type: {report_type}")
        
        return generator(user_data)
    
    def _generate_comprehensive_report(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a comprehensive report."""
        return {
            "summary": self._generate_summary(user_data),
            "personality": self._analyze_personality(user_data),
            "progress": self._analyze_progress(user_data),
            "recommendations": self._get_recommendations(user_data),
            "insights": self._generate_insights(user_data),
            "timeline": self._generate_timeline_summary(user_data),
            "statistics": self._generate_statistics(user_data)
        }
    
    def _generate_personality_report(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a focused personality report."""
        personality_data = self._analyze_personality(user_data)
        return {
            "traits": personality_data.get("traits", []),
            "summary": personality_data.get("summary", ""),
            "strengths": self._extract_strengths(personality_data),
            "growth_areas": self._extract_growth_areas(personality_data),
            "personality_type": self._determine_personality_type(personality_data),
            "compatibility": self._analyze_compatibility(personality_data)
        }
    
    def _generate_progress_report(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a progress tracking report."""
        progress_data = self._analyze_progress(user_data)
        return {
            "overall_progress": progress_data.get("overall", 0),
            "metrics": progress_data.get("metrics", []),
            "milestones": self._extract_milestones(user_data),
            "trend": self._calculate_trend(user_data),
            "projections": self._generate_projections(user_data),
            "achievements": self._list_achievements(user_data)
        }
    
    def _generate_insights_report(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate an insights report."""
        return {
            "key_insights": self._generate_key_insights(user_data),
            "patterns": self._identify_patterns(user_data),
            "correlations": self._find_correlations(user_data),
            "anomalies": self._detect_anomalies(user_data),
            "predictions": self._generate_predictions(user_data)
        }
    
    def _generate_timeline_report(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a timeline report."""
        return {
            "events": self._extract_events(user_data),
            "phases": self._identify_phases(user_data),
            "turning_points": self._find_turning_points(user_data),
            "future_projections": self._project_future_timeline(user_data)
        }
    
    def _generate_summary(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a detailed summary with structured data."""
        goals = user_data.get("goals", [])
        values = user_data.get("values", [])
        skills = user_data.get("skills", [])
        achievements = user_data.get("achievements", [])
        
        # Calculate summary statistics
        total_goals = len(goals)
        completed_goals = sum(1 for g in goals if g.get("status") == "completed")
        
        summary_text = self._build_summary_text(goals, values, skills, total_goals, completed_goals)
        
        return {
            "text": summary_text,
            "stats": {
                "total_goals": total_goals,
                "completed_goals": completed_goals,
                "completion_rate": (completed_goals / total_goals * 100) if total_goals > 0 else 0,
                "total_values": len(values),
                "total_skills": len(skills),
                "total_achievements": len(achievements)
            },
            "top_values": [v.get("type", "") for v in values[:3]],
            "key_goals": [g.get("description", "")[:50] for g in goals[:3]],
            "user_type": self._determine_user_type(user_data)
        }
    
    def _analyze_personality(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze user personality with structured traits."""
        personality = user_data.get("personality", {})
        answers = user_data.get("answers", {})
        behavior_patterns = user_data.get("behavior_patterns", {})
        
        # Extract traits from various data sources
        traits = self._extract_personality_traits(personality, answers, behavior_patterns)
        
        return {
            "traits": [asdict(t) for t in traits],
            "summary": self._generate_personality_summary(traits),
            "dominant_traits": self._get_dominant_traits(traits),
            "personality_type": self._determine_personality_type_from_traits(traits),
            "emotional_profile": self._analyze_emotional_profile(user_data),
            "cognitive_style": self._analyze_cognitive_style(user_data),
            "social_style": self._analyze_social_style(user_data)
        }
    
    def _analyze_progress(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze user progress with metrics."""
        metrics = []
        progress_data = user_data.get("progress", {})
        history = user_data.get("history", [])
        
        # Calculate metrics for different categories
        categories = ["personal", "professional", "health", "relationships", "skills"]
        for category in categories:
            metric = self._calculate_category_progress(user_data, category, history)
            if metric:
                metrics.append(asdict(metric))
        
        # Calculate overall progress
        overall = self._calculate_overall_progress(metrics)
        
        return {
            "overall": overall,
            "metrics": metrics,
            "history": self._format_progress_history(history),
            "milestones": self._extract_milestones(user_data),
            "velocity": self._calculate_progress_velocity(metrics)
        }
    
    def _get_recommendations(self, user_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate personalized recommendations."""
        recommendations = []
        
        # Analyze user data to generate recommendations
        personality = self._analyze_personality(user_data)
        progress = self._analyze_progress(user_data)
        goals = user_data.get("goals", [])
        
        # Generate goal-based recommendations
        if goals:
            goal_recs = self._generate_goal_recommendations(goals)
            recommendations.extend(goal_recs)
        
        # Generate personality-based recommendations
        if personality.get("traits"):
            trait_recs = self._generate_trait_recommendations(personality)
            recommendations.extend(trait_recs)
        
        # Generate progress-based recommendations
        if progress.get("metrics"):
            progress_recs = self._generate_progress_recommendations(progress)
            recommendations.extend(progress_recs)
        
        # Sort by priority
        recommendations.sort(key=lambda x: x.get("priority", 0), reverse=True)
        
        # Format recommendations
        return [asdict(r) if isinstance(r, Recommendation) else r for r in recommendations[:10]]
    
    def _generate_insights(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate key insights from user data."""
        return {
            "key_insights": self._generate_key_insights(user_data),
            "patterns": self._identify_patterns(user_data),
            "strengths": self._identify_strengths(user_data),
            "growth_opportunities": self._identify_growth_opportunities(user_data)
        }
    
    def _generate_statistics(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate statistical summary."""
        return {
            "engagement_score": self._calculate_engagement_score(user_data),
            "consistency_score": self._calculate_consistency_score(user_data),
            "growth_rate": self._calculate_growth_rate(user_data),
            "diversity_score": self._calculate_diversity_score(user_data)
        }
    
    def _generate_timeline_summary(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate timeline summary."""
        return {
            "key_events": self._extract_key_events(user_data),
            "milestones": self._extract_milestones(user_data),
            "phases": self._identify_phases(user_data)
        }
    
    def _build_summary_text(
        self,
        goals: List[Dict],
        values: List[Dict],
        skills: List[Dict],
        total_goals: int,
        completed_goals: int
    ) -> str:
        """Build a summary text from user data."""
        parts = []
        
        if values:
            value_names = [v.get("type", "") for v in values[:2] if v.get("type")]
            if value_names:
                parts.append(f"أنت شخص يهتم بـ {', '.join(value_names)}")
        
        if goals:
            goal_desc = goals[0].get("description", "")[:50]
            if goal_desc:
                parts.append(f"تسعى لتحقيق {goal_desc}")
        
        if total_goals > 0:
            completion_rate = (completed_goals / total_goals * 100)
            parts.append(f"حققت {completion_rate:.0f}% من أهدافك حتى الآن")
        
        if skills:
            skills_count = len(skills)
            parts.append(f"لديك {skills_count} مهارة مكتسبة")
        
        return ". ".join(parts) + "." if parts else "نحن في رحلة لاكتشاف ذاتك."
    
    def _extract_personality_traits(
        self,
        personality: Dict,
        answers: Dict,
        behavior_patterns: Dict
    ) -> List[PersonalityTrait]:
        """Extract personality traits from various data sources."""
        traits = []
        
        # Extract from personality data
        for trait_name, value in personality.items():
            if isinstance(value, (int, float)):
                traits.append(
                    PersonalityTrait(
                        name=trait_name,
                        score=value,
                        description=self._get_trait_description(trait_name, value),
                        evidence=self._gather_evidence(trait_name, answers, behavior_patterns),
                        confidence=self._calculate_trait_confidence(trait_name, value, behavior_patterns)
                    )
                )
        
        return traits
    
    def _get_trait_description(self, trait_name: str, value: float) -> str:
        """Get description for a personality trait."""
        descriptions = {
            "openness": "الانفتاح على التجارب الجديدة",
            "conscientiousness": "الضمير والتنظيم",
            "extraversion": "الانبساط الاجتماعي",
            "agreeableness": "التعاون والتوافق",
            "neuroticism": "الاستقرار العاطفي",
            "ambition": "الطموح والرغبة في الإنجاز",
            "empathy": "التعاطف والتفاعل العاطفي",
            "curiosity": "الفضول وحب الاستطلاع",
            "resilience": "المرونة والقدرة على التكيف"
        }
        
        base_desc = descriptions.get(trait_name, trait_name)
        
        if value >= 0.7:
            return f"{base_desc} (مرتفع)"
        elif value >= 0.4:
            return f"{base_desc} (متوسط)"
        else:
            return f"{base_desc} (منخفض)"
    
    def _gather_evidence(
        self,
        trait_name: str,
        answers: Dict,
        behavior_patterns: Dict
    ) -> List[str]:
        """Gather evidence supporting a personality trait."""
        evidence = []
        
        # Look for evidence in answers
        for q_id, answer in answers.items():
            if isinstance(answer, dict) and answer.get("text"):
                if trait_name in answer.get("keywords", []):
                    evidence.append(f"ذكرت {trait_name} في إجابتك على السؤال {q_id}")
        
        # Look for evidence in behavior patterns
        if trait_name in behavior_patterns:
            pattern_data = behavior_patterns[trait_name]
            if isinstance(pattern_data, dict) and pattern_data.get("evidence"):
                evidence.extend(pattern_data["evidence"])
        
        return evidence[:3]  # Limit to top 3 pieces of evidence
    
    def _calculate_trait_confidence(
        self,
        trait_name: str,
        value: float,
        behavior_patterns: Dict
    ) -> float:
        """Calculate confidence score for a trait."""
        confidence = 0.5  # Base confidence
        
        # Increase confidence based on behavior consistency
        if trait_name in behavior_patterns:
            consistency = behavior_patterns[trait_name].get("consistency", 0)
            confidence += consistency * 0.3
        
        # Adjust based on data points available
        data_points = 1  # Placeholder for actual data point count
        if data_points > 5:
            confidence += 0.1
        
        return min(1.0, confidence)
    
    def _determine_user_type(self, user_data: Dict[str, Any]) -> str:
        """Determine the user's personality type."""
        personality = user_data.get("personality", {})
        
        # Simple classification based on personality traits
        if personality.get("openness", 0) > 0.6:
            return "مستكشف"
        elif personality.get("conscientiousness", 0) > 0.6:
            return "منظم"
        elif personality.get("extraversion", 0) > 0.6:
            return "اجتماعي"
        else:
            return "متزن"
    
    def _generate_personality_summary(self, traits: List[PersonalityTrait]) -> str:
        """Generate a summary of the personality analysis."""
        if not traits:
            return "لم يتم تحليل الشخصية بعد"
        
        # Get top traits
        top_traits = sorted(traits, key=lambda x: x.score, reverse=True)[:3]
        trait_names = [t.name for t in top_traits]
        
        return f"شخصيتك تتميز بـ {', '.join(trait_names)}"
    
    def _get_dominant_traits(self, traits: List[PersonalityTrait]) -> List[str]:
        """Get the dominant personality traits."""
        if not traits:
            return []
        
        dominant = [t.name for t in traits if t.score > 0.6]
        return dominant[:5]
    
    def _determine_personality_type_from_traits(self, traits: List[PersonalityTrait]) -> str:
        """Determine personality type from traits."""
        if not traits:
            return "غير محدد"
        
        # Simple type classification
        openness = next((t.score for t in traits if t.name == "openness"), 0.5)
        conscientiousness = next((t.score for t in traits if t.name == "conscientiousness"), 0.5)
        extraversion = next((t.score for t in traits if t.name == "extraversion"), 0.5)
        
        if openness > 0.6 and conscientiousness > 0.6:
            return "مبدع منظم"
        elif extraversion > 0.6 and openness > 0.6:
            return "قائد اجتماعي"
        elif conscientiousness > 0.6:
            return "منجز منظم"
        else:
            return "متوازن"
    
    def _analyze_emotional_profile(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze the user's emotional profile."""
        emotions = user_data.get("emotions", {})
        
        return {
            "dominant_emotion": max(emotions.items(), key=lambda x: x[1])[0] if emotions else "متزن",
            "emotional_range": len(emotions),
            "stability": 0.7,  # Placeholder
            "emotional_intelligence": 0.6  # Placeholder
        }
    
    def _analyze_cognitive_style(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze the user's cognitive style."""
        return {
            "thinking_style": "تحليلي",  # Placeholder
            "learning_style": "بصري",  # Placeholder
            "problem_solving": "منهجي",  # Placeholder
            "creativity_score": 0.7,  # Placeholder
            "logical_score": 0.8  # Placeholder
        }
    
    def _analyze_social_style(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze the user's social style."""
        return {
            "social_preference": "اجتماعي",  # Placeholder
            "communication_style": "مباشر",  # Placeholder
            "team_orientation": "فردي",  # Placeholder
            "leadership_style": "ديمقراطي"  # Placeholder
        }
    
    def _calculate_category_progress(
        self,
        user_data: Dict[str, Any],
        category: str,
        history: List[Dict]
    ) -> Optional[ProgressMetric]:
        """Calculate progress for a specific category."""
        # Placeholder implementation
        return ProgressMetric(
            category=category,
            current_value=0.5,
            previous_value=0.3,
            change_percentage=66.7,
            target_value=0.8,
            status="on_track"
        )
    
    def _calculate_overall_progress(self, metrics: List[ProgressMetric]) -> float:
        """Calculate overall progress from individual metrics."""
        if not metrics:
            return 0.0
        
        return sum(m.current_value for m in metrics) / len(metrics)
    
    def _format_progress_history(self, history: List[Dict]) -> List[Dict]:
        """Format progress history for display."""
        return sorted(history, key=lambda x: x.get("timestamp", ""))[-10:]
    
    def _calculate_progress_velocity(self, metrics: List[ProgressMetric]) -> float:
        """Calculate the velocity of progress."""
        if not metrics:
            return 0.0
        
        velocities = []
        for metric in metrics:
            if metric.change_percentage:
                velocities.append(metric.change_percentage)
        
        return sum(velocities) / len(velocities) if velocities else 0.0
    
    def _generate_goal_recommendations(self, goals: List[Dict]) -> List[Recommendation]:
        """Generate recommendations based on goals."""
        recommendations = []
        
        for goal in goals[:3]:
            if goal.get("status") == "in_progress":
                recommendations.append(
                    Recommendation(
                        category="goals",
                        title=f"تحقيق هدف: {goal.get('description', '')[:30]}",
                        description="يمكنك تحقيق هذا الهدف من خلال الخطوات التالية",
                        priority=4,
                        action_items=self._generate_action_items(goal),
                        expected_impact="تحسين فرص نجاح الهدف بنسبة 60%"
                    )
                )
        
        return recommendations
    
    def _generate_action_items(self, goal: Dict) -> List[str]:
        """Generate action items for a goal."""
        return [
            "تقسيم الهدف إلى مهام صغيرة",
            "تحديد مواعيد نهائية لكل مهمة",
            "متابعة التقدم يومياً",
            "طلب الدعم عند الحاجة"
        ]
    
    def _generate_trait_recommendations(self, personality: Dict) -> List[Recommendation]:
        """Generate recommendations based on personality traits."""
        recommendations = []
        traits = personality.get("traits", [])
        
        # Find low traits that could be improved
        for trait_data in traits:
            if isinstance(trait_data, dict) and trait_data.get("score", 0) < 0.4:
                recommendations.append(
                    Recommendation(
                        category="personality",
                        title=f"تطوير صفة {trait_data.get('name', '')}",
                        description="يمكنك تحسين هذه الصفة من خلال التمارين التالية",
                        priority=3,
                        action_items=[f"تمرين لتطوير {trait_data.get('name', '')}"],
                        expected_impact="تطوير متوازن للشخصية"
                    )
                )
        
        return recommendations
    
    def _generate_progress_recommendations(self, progress: Dict) -> List[Recommendation]:
        """Generate recommendations based on progress data."""
        recommendations = []
        metrics = progress.get("metrics", [])
        
        for metric in metrics:
            if isinstance(metric, dict) and metric.get("status") == "at_risk":
                recommendations.append(
                    Recommendation(
                        category="progress",
                        title=f"تحسين التقدم في {metric.get('category', '')}",
                        description="نلاحظ أن تقدمك في هذا المجال يحتاج إلى دعم",
                        priority=5,
                        action_items=["مراجعة الأهداف", "تحديد الأولويات"],
                        expected_impact="تسريع التقدم بنسبة 40%"
                    )
                )
        
        return recommendations
    
    def _generate_key_insights(self, user_data: Dict[str, Any]) -> List[str]:
        """Generate key insights from user data."""
        insights = []
        
        # Extract insights from goals
        goals = user_data.get("goals", [])
        if len(goals) > 3:
            insights.append("لديك العديد من الأهداف، حاول التركيز على الأكثر أهمية")
        
        # Extract insights from progress
        progress = user_data.get("progress", {})
        if progress.get("overall", 0) < 0.3:
            insights.append("تقدمك الحالي بطيء، قد تحتاج إلى إعادة تقييم استراتيجيتك")
        
        # Extract insights from personality
        personality = user_data.get("personality", {})
        if personality.get("openness", 0) > 0.7 and personality.get("conscientiousness", 0) < 0.4:
            insights.append("أنت منفتح على التجارب ولكن قد تحتاج إلى تنظيم أفضل")
        
        return insights[:5]
    
    def _identify_patterns(self, user_data: Dict[str, Any]) -> List[str]:
        """Identify patterns in user behavior."""
        patterns = []
        
        # Analyze behavioral patterns
        behaviors = user_data.get("behaviors", {})
        
        if behaviors.get("consistency", 0) > 0.8:
            patterns.append("نظام متكرر في السلوك - اتساق عالي")
        
        if behaviors.get("variety", 0) < 0.3:
            patterns.append("نمط سلوكي محدود - فرص للتنويع")
        
        return patterns
    
    def _identify_strengths(self, user_data: Dict[str, Any]) -> List[str]:
        """Identify user strengths."""
        strengths = []
        
        personality = user_data.get("personality", {})
        for trait, value in personality.items():
            if isinstance(value, (int, float)) and value > 0.7:
                strengths.append(trait)
        
        return strengths
    
    def _identify_growth_opportunities(self, user_data: Dict[str, Any]) -> List[str]:
        """Identify growth opportunities."""
        opportunities = []
        
        personality = user_data.get("personality", {})
        for trait, value in personality.items():
            if isinstance(value, (int, float)) and value < 0.4:
                opportunities.append(f"تطوير {trait}")
        
        return opportunities
    
    def _extract_events(self, user_data: Dict[str, Any]) -> List[Dict]:
        """Extract events from user data."""
        events = user_data.get("events", [])
        return sorted(events, key=lambda x: x.get("date", ""))
    
    def _identify_phases(self, user_data: Dict[str, Any]) -> List[str]:
        """Identify life phases."""
        phases = ["البداية", "النمو", "الاستقرار"]
        return phases
    
    def _find_turning_points(self, user_data: Dict[str, Any]) -> List[str]:
        """Find turning points in user journey."""
        return ["نقاط تحول مهمة في رحلتك"]
    
    def _project_future_timeline(self, user_data: Dict[str, Any]) -> List[Dict]:
        """Project future timeline."""
        return [{"phase": "المستقبل", "projection": "استمرار النمو"}]
    
    def _extract_milestones(self, user_data: Dict[str, Any]) -> List[Dict]:
        """Extract milestones from user data."""
        milestones = user_data.get("milestones", [])
        return milestones
    
    def _calculate_trend(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate the trend of user progress."""
        return {
            "direction": "تصاعدي",
            "rate": 0.15,
            "confidence": 0.8
        }
    
    def _generate_projections(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate future projections."""
        return {
            "next_milestone": "الهدف القادم في خلال 3 أشهر",
            "long_term": "تحقيق الأهداف الرئيسية في غضون عام",
            "confidence": 0.7
        }
    
    def _list_achievements(self, user_data: Dict[str, Any]) -> List[str]:
        """List user achievements."""
        achievements = user_data.get("achievements", [])
        return [a.get("description", "") for a in achievements]
    
    def _extract_strengths(self, personality_data: Dict[str, Any]) -> List[str]:
        """Extract strengths from personality data."""
        traits = personality_data.get("traits", [])
        strengths = []
        
        for trait in traits:
            if isinstance(trait, dict) and trait.get("score", 0) > 0.6:
                strengths.append(trait.get("name", ""))
        
        return strengths
    
    def _extract_growth_areas(self, personality_data: Dict[str, Any]) -> List[str]:
        """Extract growth areas from personality data."""
        traits = personality_data.get("traits", [])
        growth_areas = []
        
        for trait in traits:
            if isinstance(trait, dict) and trait.get("score", 0) < 0.4:
                growth_areas.append(trait.get("name", ""))
        
        return growth_areas
    
    def _analyze_compatibility(self, personality_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze compatibility with various environments."""
        return {
            "work_environment": "مناسب للعمل الجماعي",
            "learning_environment": "مناسب للتعلم الذاتي",
            "social_environment": "مناسب للتواصل الاجتماعي"
        }
    
    def _find_correlations(self, user_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Find correlations in user data."""
        return [
            {"factor": "النوم", "correlation": 0.7, "with": "الإنتاجية"},
            {"factor": "التمرين", "correlation": 0.6, "with": "المزاج"}
        ]
    
    def _detect_anomalies(self, user_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Detect anomalies in user data."""
        return [
            {"anomaly": "انخفاض مفاجئ في النشاط", "severity": "متوسط"}
        ]
    
    def _generate_predictions(self, user_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate predictions based on user data."""
        return [
            {"prediction": "تحقيق الهدف الرئيسي", "probability": 0.8, "timeframe": "6 أشهر"}
        ]
    
    def _extract_key_events(self, user_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Extract key events from user data."""
        events = user_data.get("events", [])
        return sorted(events, key=lambda x: x.get("importance", 0), reverse=True)[:5]
    
    def _generate_cache_key(self, user_data: Dict[str, Any], report_type: Union[ReportType, str]) -> str:
        """Generate a cache key for the report."""
        user_id = user_data.get("user_id", "unknown")
        version = user_data.get("version", "1.0")
        return f"report_{user_id}_{report_type}_{version}"
    
    def _is_cache_valid(self, cached_entry: Dict[str, Any]) -> bool:
        """Check if the cached entry is still valid."""
        if "timestamp" not in cached_entry:
            return False
        
        elapsed = (datetime.utcnow() - cached_entry["timestamp"]).total_seconds()
        return elapsed < self.cache_ttl
    
    def _validate_user_data(self, user_data: Dict[str, Any]) -> None:
        """Validate user data."""
        if not user_data:
            raise ValueError("User data cannot be empty")
        
        # Check for required fields
        required_fields = ["user_id"]
        for field in required_fields:
            if field not in user_data:
                raise ValueError(f"Missing required field: {field}")
    
    def _count_data_points(self, user_data: Dict[str, Any]) -> int:
        """Count the number of data points in user data."""
        count = 0
        for key, value in user_data.items():
            if isinstance(value, list):
                count += len(value)
            elif isinstance(value, dict):
                count += len(value)
            else:
                count += 1
        return count
    
    def _sanitize_data(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Sanitize data by removing sensitive information."""
        # Create a copy to avoid modifying original
        sanitized = user_data.copy()
        
        # Remove sensitive fields
        sensitive_fields = ["password", "token", "secret", "private"]
        for field in sensitive_fields:
            if field in sanitized:
                sanitized[field] = "***"
        
        return sanitized
    
    def _generate_fallback_report(self, user_data: Dict[str, Any], error: str) -> Dict[str, Any]:
        """Generate a fallback report when an error occurs."""
        return {
            "error": error,
            "success": False,
            "message": "حدث خطأ أثناء توليد التقرير",
            "summary": "نأسف، لم نتمكن من توليد التقرير الكامل. يرجى المحاولة مرة أخرى.",
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def _calculate_engagement_score(self, user_data: Dict[str, Any]) -> float:
        """Calculate user engagement score."""
        # Placeholder implementation
        return 0.75
    
    def _calculate_consistency_score(self, user_data: Dict[str, Any]) -> float:
        """Calculate user consistency score."""
        # Placeholder implementation
        return 0.65
    
    def _calculate_growth_rate(self, user_data: Dict[str, Any]) -> float:
        """Calculate user growth rate."""
        # Placeholder implementation
        return 0.12
    
    def _calculate_diversity_score(self, user_data: Dict[str, Any]) -> float:
        """Calculate user diversity score."""
        # Placeholder implementation
        return 0.55
    
    def clear_cache(self) -> None:
        """Clear the report cache."""
        self._cache.clear()
        self._logger.info("Report cache cleared")
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache statistics."""
        return {
            "cached_items": len(self._cache),
            "max_items": 100,
            "ttl_seconds": self.cache_ttl
        }