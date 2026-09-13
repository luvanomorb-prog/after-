# backend/src/onboarding/questions/__init__.py
from .questions_data import QUESTIONS, get_questions, get_question_by_id

__all__ = ['QUESTIONS', 'get_questions', 'get_question_by_id']