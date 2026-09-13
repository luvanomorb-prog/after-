# src/onboarding/question_engine.py
from typing import Dict, Any, List, Optional
from .questions import QUESTIONS_15, Question, QuestionCategory, get_question_by_id
import re
import logging

logger = logging.getLogger(__name__)

class AdaptiveQuestionEngine:
    """محرك الأسئلة المتكيف - يطرح الأسئلة ويتابع الإجابات ديناميكياً"""
    
    def __init__(self):
        self.asked_questions = []
        self.answers = {}
        self.current_depth = 1
        self.max_depth = 3
        self.completed = False
        self.current_index = 0
        self.total_questions = len(QUESTIONS_15)  # ✅ 15 سؤالاً
    
    def get_next_question(self, user_profile: Dict[str, Any] = None) -> Optional[Dict[str, Any]]:
        """الحصول على السؤال التالي بناءً على الإجابات السابقة"""
        logger.info(f"📝 Getting next question. Asked: {len(self.asked_questions)}, Total: {self.total_questions}")
        
        if self.completed:
            logger.info("✅ All questions completed")
            return None
        
        if len(self.asked_questions) >= self.total_questions:
            self.completed = True
            return None
        
        for q in QUESTIONS_15:
            if q.id not in self.asked_questions:
                self.asked_questions.append(q.id)
                logger.info(f"📝 Returning question: {q.id}")
                return q.to_dict()
        
        self.completed = True
        return None
    
    def process_answer(self, question_id: str, answer: str, language: str = "ar") -> Dict[str, Any]:
        """معالجة إجابة المستخدم واستخراج المعلومات"""
        logger.info(f"📝 Processing answer for question: {question_id}")
        
        if question_id in self.answers:
            logger.info(f"⚠️ Question {question_id} already answered")
            return {
                "question_id": question_id,
                "answer": answer,
                "extracted_info": self.answers[question_id].get("extracted_info", {}),
                "follow_up": None,
                "depth_achieved": self.current_depth
            }
        
        extracted_info = self._extract_info(answer, language)
        
        # ✅ تخزين الإجابة
        self.answers[question_id] = {
            "text": answer,
            "language": language,
            "timestamp": "now",
            "extracted_info": extracted_info
        }
        
        logger.info(f"✅ Answer stored. Total answers: {len(self.answers)}")
        
        follow_up = self._check_follow_up(question_id, answer, language)
        self.current_depth = self._calculate_depth(answer)
        
        return {
            "question_id": question_id,
            "answer": answer,
            "extracted_info": extracted_info,
            "follow_up": follow_up,
            "depth_achieved": self.current_depth
        }
    
    def _extract_info(self, answer: str, language: str) -> Dict[str, Any]:
        info = {
            "entities": [],
            "sentiment": "neutral",
            "topics": [],
            "keywords": [],
            "emotional_intensity": 0.5
        }
        
        words = re.findall(r'\b\w+\b', answer.lower())
        keywords = [w for w in words if len(w) > 3]
        info["keywords"] = keywords[:10]
        
        positive_words = ["سعيد", "فرحة", "حب", "نجاح", "أمل", "جميل", "رائع", "ممتاز", "سعادة", "تفاؤل"]
        negative_words = ["خوف", "حزن", "فشل", "ندم", "قلق", "توتر", "صعب", "مؤلم", "غضب", "يأس"]
        
        pos_count = sum(1 for w in keywords if w in positive_words)
        neg_count = sum(1 for w in keywords if w in negative_words)
        
        if pos_count > neg_count:
            info["sentiment"] = "positive"
            info["emotional_intensity"] = min(1.0, 0.5 + (pos_count - neg_count) * 0.1)
        elif neg_count > pos_count:
            info["sentiment"] = "negative"
            info["emotional_intensity"] = min(1.0, 0.5 + (neg_count - pos_count) * 0.1)
        else:
            info["sentiment"] = "neutral"
            info["emotional_intensity"] = 0.5
        
        return info
    
    def _check_follow_up(self, question_id: str, answer: str, language: str) -> Optional[str]:
        q = get_question_by_id(question_id)
        if not q or not q.get("follow_ups"):
            return None
        
        word_count = len(answer.split())
        
        if word_count < 10:
            if language == "ar":
                return "يمكنك التوسع أكثر، أخبرني المزيد عن هذا."
            return "You can expand more, tell me more about this."
        
        for follow_up in q["follow_ups"]:
            condition = follow_up.get("condition", "")
            if condition == "length < 20" and word_count < 20:
                return follow_up.get(f"question_{language}", follow_up.get("question_en"))
            if condition == "contains_work" and "عمل" in answer.lower():
                return follow_up.get(f"question_{language}", follow_up.get("question_en"))
            if condition == "contains_analyze" and ("حلل" in answer.lower() or "analyze" in answer.lower()):
                return follow_up.get(f"question_{language}", follow_up.get("question_en"))
            if condition == "contains_people" and ("الناس" in answer.lower() or "people" in answer.lower()):
                return follow_up.get(f"question_{language}", follow_up.get("question_en"))
        
        return None
    
    def _calculate_depth(self, answer: str) -> int:
        word_count = len(answer.split())
        if word_count > 50:
            return 3
        elif word_count > 20:
            return 2
        return 1
    
    def get_progress(self) -> Dict[str, Any]:
        """الحصول على تقدم عملية التسجيل"""
        total = self.total_questions
        answered = len(self.answers)
        return {
            "total_questions": total,
            "answered": answered,
            "remaining": total - answered,
            "completion_percentage": (answered / total) * 100 if total > 0 else 0,
            "completed": self.completed
        }
    
    def get_all_answers(self) -> Dict[str, Any]:
        return self.answers