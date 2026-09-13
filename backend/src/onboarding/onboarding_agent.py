from typing import Dict, Any, List, Optional
import json

class OnboardingAgent:
    def __init__(self):
        self.questions = self._load_questions()
        self.total_questions = len(self.questions)
    
    def _load_questions(self) -> List[Dict[str, Any]]:
        """Load onboarding questions"""
        return [
            {
                "id": "q1",
                "text": "ما هو هدفك الأكبر في الحياة؟",
                "category": "goals"
            },
            {
                "id": "q2",
                "text": "ما هي القيم التي تعتز بها أكثر؟",
                "category": "values"
            },
            {
                "id": "q3",
                "text": "كيف تصف نفسك في ثلاث كلمات؟",
                "category": "personality"
            },
            {
                "id": "q4",
                "text": "ما هو التحدي الأكبر الذي تواجهه حالياً؟",
                "category": "challenges"
            },
            {
                "id": "q5",
                "text": "أين ترى نفسك بعد 5 سنوات؟",
                "category": "future"
            }
        ]
    
    def get_first_question(self, language: str = "ar") -> Dict[str, Any]:
        """Get the first question"""
        if self.questions:
            return self.questions[0]
        return {"id": "default", "text": "ما هو هدفك؟", "category": "general"}
    
    def process_answer(self, digital_twin: Any, question_id: str, answer: str) -> Dict[str, Any]:
        """Process an onboarding answer"""
        # Find current question index
        current_index = -1
        for i, q in enumerate(self.questions):
            if q["id"] == question_id:
                current_index = i
                break
        
        if current_index < 0:
            raise ValueError("Unknown onboarding question")

        answered = current_index + 1
        
        # Check if complete
        is_complete = current_index >= self.total_questions - 1
        
        # Get next question
        next_question = None
        if not is_complete and current_index + 1 < len(self.questions):
            next_question = self.questions[current_index + 1]
        
        # Store answer (in a real implementation, save to database)
        # For now, just return the result
        
        return {
            "answered": answered,
            "is_complete": is_complete,
            "next_question": next_question
        }
    
    def get_total_questions(self) -> int:
        """Get total number of questions"""
        return self.total_questions

    def get_question(self, index: int) -> Optional[Dict[str, Any]]:
        """Return the next unanswered question, or None when onboarding is complete."""
        if 0 <= index < self.total_questions:
            return self.questions[index]
        return None
