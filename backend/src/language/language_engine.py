# src/language/language_engine.py
from typing import Dict, Any, List, Optional, Tuple, Union
from enum import Enum
from dataclasses import dataclass, field, asdict
from datetime import datetime
import re
import logging
import unicodedata
from collections import Counter, defaultdict

from .parsers import TextParser, LanguageDetector, LanguageCode, ParsedText

logger = logging.getLogger(__name__)


class ProcessingLevel(str, Enum):
    """Level of text processing."""
    BASIC = "basic"          # Basic processing (detection, normalization)
    STANDARD = "standard"    # Standard processing (parsing, sentiment)
    ADVANCED = "advanced"    # Advanced processing (entities, semantics)
    COMPLETE = "complete"    # Complete processing (all features)


@dataclass
class ProcessedText:
    """Complete processed text result."""
    original_text: str
    normalized_text: str
    detected_language: str
    language_confidence: float
    processing_level: str
    tokens: List[str]
    sentences: List[str]
    keywords: List[str]
    questions: List[Dict[str, Any]]
    entities: List[Dict[str, Any]]
    sentiment: Dict[str, Any]
    complexity: Dict[str, Any]
    topics: List[str]
    metrics: Dict[str, Any]
    has_errors: bool = False
    errors: List[str] = field(default_factory=list)
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())


class LanguageEngine:
    """
    Comprehensive language understanding engine.
    
    Features:
    - Multi-language detection and processing
    - Advanced text parsing and analysis
    - Sentiment analysis with intensity scoring
    - Named entity recognition
    - Topic extraction
    - Text summarization
    - Language translation support
    - Semantic analysis
    - Context-aware processing
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the language engine.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.LanguageEngine")
        
        # Initialize components
        self.language_detector = LanguageDetector(config)
        self.text_parser = TextParser(config)
        
        # Supported languages
        self.supported_languages = {
            "ar": "Arabic",
            "darija": "Darija (Moroccan Arabic)",
            "en": "English",
            "fr": "French",
            "es": "Spanish",
            "de": "German"
        }
        
        # Initialize language-specific resources
        self._sentiment_lexicons = self._initialize_sentiment_lexicons()
        self._emotion_lexicons = self._initialize_emotion_lexicons()
        self._translations = self._initialize_translations()
        self._abbreviations = self._initialize_abbreviations()
        self._honorifics = self._initialize_honorifics()
        
        # Default processing level
        self.default_processing_level = self.config.get(
            "default_processing_level",
            ProcessingLevel.STANDARD.value
        )
    
    def _initialize_sentiment_lexicons(self) -> Dict[str, Dict[str, float]]:
        """Initialize comprehensive sentiment lexicons."""
        return {
            "ar": {
                # Positive
                "سعيد": 0.8, "فرح": 0.7, "حب": 0.9, "نجاح": 0.8, "أمل": 0.7,
                "جميل": 0.6, "رائع": 0.8, "ممتاز": 0.9, "مبتهج": 0.7,
                "متفائل": 0.7, "إيجابي": 0.6, "راحة": 0.6, "سلام": 0.7,
                "شكر": 0.6, "امتنان": 0.7, "رضا": 0.6, "فخر": 0.7,
                "حماس": 0.8, "شغف": 0.7, "إلهام": 0.6, "تفاؤل": 0.7,
                # Negative
                "خوف": -0.7, "حزن": -0.8, "فشل": -0.7, "ندم": -0.6,
                "قلق": -0.6, "توتر": -0.5, "صعب": -0.5, "مؤلم": -0.7,
                "غضب": -0.7, "اكتئاب": -0.8, "يأس": -0.8, "حسرة": -0.7,
                "كآبة": -0.6, "ملل": -0.4, "خيبة": -0.6, "فقدان": -0.7,
                "عجز": -0.6, "ضعف": -0.5, "تردد": -0.4, "شك": -0.4
            },
            "darija": {
                # Positive
                "مزيان": 0.8, "فرحان": 0.7, "حب": 0.9, "نجاح": 0.8, "أمل": 0.7,
                "جميل": 0.6, "رائع": 0.8, "ممتاز": 0.9, "مبتهج": 0.7,
                "متفائل": 0.7, "راحة": 0.6, "سلام": 0.7, "شكر": 0.6,
                # Negative
                "خوف": -0.7, "حزين": -0.8, "فشل": -0.7, "ندم": -0.6,
                "قلق": -0.6, "توتر": -0.5, "صعيب": -0.5, "مؤلم": -0.7,
                "غضبان": -0.7, "يأس": -0.8, "خيبة": -0.6
            },
            "en": {
                # Positive
                "happy": 0.8, "joy": 0.9, "love": 0.9, "success": 0.8,
                "hope": 0.7, "beautiful": 0.7, "great": 0.8, "excellent": 0.9,
                "wonderful": 0.8, "amazing": 0.9, "fantastic": 0.8,
                "grateful": 0.7, "peaceful": 0.7, "blessed": 0.8,
                "optimistic": 0.7, "confident": 0.6, "inspired": 0.7,
                # Negative
                "fear": -0.7, "sad": -0.8, "failure": -0.7, "regret": -0.6,
                "anxiety": -0.6, "stress": -0.5, "difficult": -0.5,
                "painful": -0.7, "angry": -0.7, "depressed": -0.8,
                "despair": -0.8, "heartbreak": -0.7, "lonely": -0.6,
                "frustrated": -0.6, "hopeless": -0.8
            },
            "fr": {
                # Positive
                "heureux": 0.8, "joie": 0.9, "amour": 0.9, "succès": 0.8,
                "espoir": 0.7, "beau": 0.7, "excellent": 0.9, "merveilleux": 0.8,
                "formidable": 0.8, "génial": 0.7, "reconnaissant": 0.7,
                # Negative
                "peur": -0.7, "triste": -0.8, "échec": -0.7, "regret": -0.6,
                "anxiété": -0.6, "stress": -0.5, "difficile": -0.5,
                "douloureux": -0.7, "colère": -0.7, "déprimé": -0.8,
                "désespoir": -0.8, "solitaire": -0.6
            }
        }
    
    def _initialize_emotion_lexicons(self) -> Dict[str, Dict[str, List[str]]]:
        """Initialize emotion lexicons for advanced emotion detection."""
        return {
            "ar": {
                "anger": ["غضب", "غاضب", "منزعج", "محبط", "مستاء"],
                "fear": ["خوف", "قلق", "توتر", "خائف", "مرعوب"],
                "sadness": ["حزن", "كئيب", "مكتئب", "حزين", "باكي"],
                "joy": ["فرح", "سعيد", "مبتهج", "مسرور", "مرح"],
                "love": ["حب", "عشق", "مودة", "حنان", "ولع"],
                "surprise": ["مندهش", "متعجب", "مذهول", "مفاجئ"],
                "anticipation": ["متفائل", "متشوق", "مترقب", "متحمس"],
                "trust": ["ثقة", "أمان", "طمأنينة", "صدق"]
            },
            "en": {
                "anger": ["angry", "furious", "outraged", "frustrated", "annoyed"],
                "fear": ["afraid", "scared", "terrified", "anxious", "worried"],
                "sadness": ["sad", "depressed", "gloomy", "miserable", "heartbroken"],
                "joy": ["happy", "joyful", "delighted", "ecstatic", "elated"],
                "love": ["love", "adore", "cherish", "devoted", "fond"],
                "surprise": ["surprised", "amazed", "astonished", "shocked"],
                "anticipation": ["optimistic", "eager", "hopeful", "excited"],
                "trust": ["trust", "faith", "confidence", "reliable"]
            }
        }
    
    def _initialize_translations(self) -> Dict[str, Dict[str, Dict[str, str]]]:
        """Initialize common translations."""
        return {
            "ar_to_en": {
                "مرحباً": "hello",
                "شكراً": "thank you",
                "مع السلامة": "goodbye",
                "كيف حالك": "how are you",
                "أنا بخير": "i am fine"
            },
            "en_to_ar": {
                "hello": "مرحباً",
                "thank you": "شكراً",
                "goodbye": "مع السلامة",
                "how are you": "كيف حالك",
                "i am fine": "أنا بخير"
            }
        }
    
    def _initialize_abbreviations(self) -> Dict[str, Dict[str, str]]:
        """Initialize common abbreviations."""
        return {
            "ar": {
                "د": "الدكتور",
                "د.": "الدكتور",
                "أ": "الأستاذ",
                "أ.": "الأستاذ",
                "ج": "الجنرال"
            },
            "en": {
                "dr": "doctor",
                "dr.": "doctor",
                "mr": "mister",
                "mr.": "mister",
                "mrs": "missus",
                "mrs.": "missus",
                "ms": "miss",
                "ms.": "miss",
                "prof": "professor",
                "prof.": "professor"
            },
            "fr": {
                "dr": "docteur",
                "dr.": "docteur",
                "m": "monsieur",
                "m.": "monsieur",
                "mme": "madame",
                "mme.": "madame",
                "mlle": "mademoiselle",
                "mlle.": "mademoiselle"
            }
        }
    
    def _initialize_honorifics(self) -> Dict[str, List[str]]:
        """Initialize honorifics by language."""
        return {
            "ar": ["السيد", "السيدة", "الأستاذ", "الدكتور", "المهندس", "الشيخ"],
            "en": ["mr", "mrs", "ms", "dr", "prof", "sir", "madam"],
            "fr": ["monsieur", "madame", "mademoiselle", "docteur", "professeur"]
        }
    
    def process_text(
        self,
        text: str,
        processing_level: str = "auto",
        language: str = "auto",
        return_detailed: bool = True
    ) -> Dict[str, Any]:
        """
        Process text with comprehensive analysis.
        
        Args:
            text: Text to process
            processing_level: Level of processing (basic, standard, advanced, complete, auto)
            language: Language code or "auto" for automatic detection
            return_detailed: Whether to return detailed results
            
        Returns:
            Dictionary with processed results
        """
        try:
            # Detect language if auto
            if language == "auto":
                detected_lang, confidence = self.language_detector.detect(
                    text,
                    return_confidence=True
                )
                if isinstance(detected_lang, tuple):
                    detected_lang, confidence = detected_lang
            else:
                detected_lang = language
                confidence = 0.9
            
            # Determine processing level
            if processing_level == "auto":
                processing_level = self._determine_processing_level(text)
            
            # Normalize text
            normalized_text = self._normalize_text(text, detected_lang)
            
            # Parse text
            parsed = self.text_parser.parse(
                normalized_text if processing_level != ProcessingLevel.BASIC.value else text,
                detected_lang
            )
            
            # Initialize result
            result = ProcessedText(
                original_text=text,
                normalized_text=normalized_text,
                detected_language=detected_lang,
                language_confidence=confidence,
                processing_level=processing_level,
                tokens=[],
                sentences=[],
                keywords=[],
                questions=[],
                entities=[],
                sentiment={},
                complexity={},
                topics=[],
                metrics={}
            )
            
            # Process based on level
            if processing_level in [ProcessingLevel.STANDARD.value, ProcessingLevel.ADVANCED.value, ProcessingLevel.COMPLETE.value]:
                # Parse and extract
                if isinstance(parsed, dict):
                    result.tokens = parsed.get("words", [])
                    result.sentences = parsed.get("sentences", [])
                    result.keywords = parsed.get("keywords", [])
                    result.questions = parsed.get("questions", [])
                    result.complexity = parsed.get("complexity", {})
                    result.metrics = parsed.get("metrics", {})
            
            if processing_level in [ProcessingLevel.ADVANCED.value, ProcessingLevel.COMPLETE.value]:
                # Advanced features
                result.entities = self._extract_entities(normalized_text, detected_lang)
                result.topics = self.text_parser.extract_topics(
                    normalized_text,
                    detected_lang
                )
            
            if processing_level == ProcessingLevel.COMPLETE.value:
                # Complete features
                result.sentiment = self._analyze_sentiment(
                    normalized_text,
                    detected_lang,
                    result.tokens
                )
                # Add emotion analysis
                emotions = self._analyze_emotions(normalized_text, detected_lang)
                result.sentiment["emotions"] = emotions
            
            # If basic level, only do minimal processing
            if processing_level == ProcessingLevel.BASIC.value:
                result.tokens = self._tokenize_basic(text, detected_lang)
                result.sentences = self._split_basic_sentences(text)
            
            # Convert to dict
            result_dict = asdict(result)
            
            # Add processing metadata
            result_dict["processing_metadata"] = {
                "level": processing_level,
                "duration_ms": 0,  # Placeholder
                "features_extracted": self._get_extracted_features(processing_level)
            }
            
            return result_dict
            
        except Exception as e:
            self._logger.error(f"Error processing text: {str(e)}", exc_info=True)
            return {
                "error": str(e),
                "original_text": text,
                "detected_language": "ar",
                "processing_level": processing_level,
                "timestamp": datetime.utcnow().isoformat(),
                "has_errors": True
            }
    
    def _determine_processing_level(self, text: str) -> str:
        """Determine appropriate processing level based on text."""
        text_length = len(text)
        word_count = len(text.split())
        
        if text_length < 10 or word_count < 3:
            return ProcessingLevel.BASIC.value
        elif text_length < 50 or word_count < 10:
            return ProcessingLevel.STANDARD.value
        elif text_length < 200 or word_count < 40:
            return ProcessingLevel.ADVANCED.value
        else:
            return ProcessingLevel.COMPLETE.value
    
    def _normalize_text(self, text: str, language: str) -> str:
        """Normalize text with language-specific rules."""
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text.strip())
        
        # Remove excessive punctuation
        text = re.sub(r'([!?.،;:]){3,}', r'\1', text)
        
        # Normalize Arabic text
        if language in ["ar", "darija"]:
            # Normalize Arabic characters
            text = text.replace('أ', 'ا')
            text = text.replace('إ', 'ا')
            text = text.replace('آ', 'ا')
            text = text.replace('ة', 'ه')
            text = text.replace('ى', 'ي')
            
            # Remove diacritics
            text = re.sub(r'[\u064B-\u065F\u0670]', '', text)
        
        # Normalize English text
        elif language == "en":
            # Remove duplicate letters (except intentional)
            text = re.sub(r'(.)\1{2,}', r'\1\1', text)
        
        return text
    
    def _tokenize_basic(self, text: str, language: str) -> List[str]:
        """Basic tokenization for simple processing."""
        # Remove punctuation
        text = re.sub(r'[^\w\s]', ' ', text)
        # Split and filter
        tokens = [t for t in text.split() if len(t) > 1]
        return tokens
    
    def _split_basic_sentences(self, text: str) -> List[str]:
        """Basic sentence splitting."""
        sentences = re.split(r'[.!?؟]\s+', text)
        return [s.strip() for s in sentences if s.strip()]
    
    def _analyze_sentiment(
        self,
        text: str,
        language: str,
        tokens: List[str]
    ) -> Dict[str, Any]:
        """Advanced sentiment analysis with intensity scoring."""
        lexicon = self._sentiment_lexicons.get(language, self._sentiment_lexicons["ar"])
        
        total_score = 0.0
        word_count = 0
        positive_matches = []
        negative_matches = []
        
        # Check each word in lexicon
        for word in tokens:
            if word in lexicon:
                score = lexicon[word]
                total_score += score
                word_count += 1
                
                if score > 0:
                    positive_matches.append((word, score))
                elif score < 0:
                    negative_matches.append((word, score))
        
        # Calculate scores
        if word_count > 0:
            average_score = total_score / word_count
        else:
            average_score = 0.0
        
        # Calculate intensity
        intensity = min(1.0, abs(total_score) / (word_count * 2) if word_count > 0 else 0)
        
        # Determine sentiment
        if average_score > 0.15:
            sentiment_label = "positive"
            sentiment_strength = min(1.0, average_score / 0.5)
        elif average_score < -0.15:
            sentiment_label = "negative"
            sentiment_strength = min(1.0, abs(average_score) / 0.5)
        else:
            sentiment_label = "neutral"
            sentiment_strength = 0.0
        
        return {
            "score": round(average_score, 3),
            "label": sentiment_label,
            "strength": round(sentiment_strength, 3),
            "intensity": round(intensity, 3),
            "positive_count": len(positive_matches),
            "negative_count": len(negative_matches),
            "total_words_analyzed": word_count,
            "positive_words": [w for w, _ in positive_matches[:5]],
            "negative_words": [w for w, _ in negative_matches[:5]],
            "confidence": min(1.0, word_count / 20)
        }
    
    def _analyze_emotions(self, text: str, language: str) -> Dict[str, float]:
        """Analyze emotions in text."""
        lexicon = self._emotion_lexicons.get(language, self._emotion_lexicons["en"])
        tokens = self._tokenize_basic(text.lower(), language)
        
        emotion_scores = defaultdict(float)
        total_matches = 0
        
        for emotion, words in lexicon.items():
            for word in words:
                if word in tokens:
                    emotion_scores[emotion] += 1.0
                    total_matches += 1
        
        # Normalize scores
        if total_matches > 0:
            for emotion in emotion_scores:
                emotion_scores[emotion] /= total_matches
        
        # Ensure all emotions are present
        for emotion in lexicon.keys():
            if emotion not in emotion_scores:
                emotion_scores[emotion] = 0.0
        
        # Sort by score
        sorted_emotions = sorted(
            emotion_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        return {
            "dominant": sorted_emotions[0][0] if sorted_emotions and sorted_emotions[0][1] > 0 else "neutral",
            "scores": dict(sorted_emotions[:5]),
            "emotional_richness": len([e for e, s in emotion_scores.items() if s > 0])
        }
    
    def _extract_entities(
        self,
        text: str,
        language: str
    ) -> List[Dict[str, Any]]:
        """Extract named entities with confidence scoring."""
        entities = []
        
        # Extract person names
        honorifics = self._honorifics.get(language, [])
        words = text.split()
        
        for i, word in enumerate(words):
            # Check for honorifics
            if word in honorifics and i + 1 < len(words):
                name = words[i + 1]
                if len(name) > 1:
                    entities.append({
                        "type": "person",
                        "value": f"{word} {name}",
                        "confidence": 0.7,
                        "source": "honorific"
                    })
                continue
            
            # Check for capitalized words (English/French)
            if language in ["en", "fr"]:
                if word and word[0].isupper() and len(word) > 2:
                    # Check if it's not the start of a sentence
                    if i > 0 and words[i - 1].endswith('.'):
                        continue
                    entities.append({
                        "type": "name",
                        "value": word,
                        "confidence": 0.5,
                        "source": "capitalization"
                    })
        
        # Extract numbers
        numbers = re.findall(r'\b\d+\b', text)
        for num in numbers[:5]:  # Limit numbers
            entities.append({
                "type": "number",
                "value": num,
                "confidence": 0.9,
                "source": "regex"
            })
        
        # Extract dates
        date_patterns = [
            r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',  # MM/DD/YYYY
            r'\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{2,4}\b',
            r'\b\d{1,2}\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)\s+\d{2,4}\b'
        ]
        
        for pattern in date_patterns:
            dates = re.findall(pattern, text, re.IGNORECASE)
            for date in dates[:3]:
                entities.append({
                    "type": "date",
                    "value": date if isinstance(date, str) else str(date[0]) if date else "",
                    "confidence": 0.8,
                    "source": "regex"
                })
        
        # Extract emails
        emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
        for email in emails[:3]:
            entities.append({
                "type": "email",
                "value": email,
                "confidence": 0.95,
                "source": "regex"
            })
        
        return entities[:15]  # Limit total entities
    
    def _get_extracted_features(self, processing_level: str) -> List[str]:
        """Get list of features extracted at each processing level."""
        features = {
            ProcessingLevel.BASIC.value: ["language_detection", "normalization"],
            ProcessingLevel.STANDARD.value: ["language_detection", "normalization", "parsing", "sentiment"],
            ProcessingLevel.ADVANCED.value: ["language_detection", "normalization", "parsing", "sentiment", "entities", "topics"],
            ProcessingLevel.COMPLETE.value: ["language_detection", "normalization", "parsing", "sentiment", "entities", "topics", "emotions"]
        }
        return features.get(processing_level, ["language_detection"])
    
    # Public convenience methods
    
    def detect_language(self, text: str, return_confidence: bool = False) -> Union[str, Tuple[str, float]]:
        """Detect language of text."""
        return self.language_detector.detect(text, return_confidence)
    
    def extract_keywords(self, text: str, language: str = "auto") -> List[str]:
        """Extract keywords from text."""
        if language == "auto":
            language = self.detect_language(text)
        return self.text_parser.extract_keywords(text, language)
    
    def extract_questions(self, text: str, language: str = "auto") -> List[Dict[str, Any]]:
        """Extract questions from text."""
        if language == "auto":
            language = self.detect_language(text)
        sentences = self.text_parser._split_sentences(text, language)
        return self.text_parser._extract_questions(sentences, language)
    
    def analyze_sentiment(self, text: str, language: str = "auto") -> Dict[str, Any]:
        """Analyze sentiment of text."""
        if language == "auto":
            language = self.detect_language(text)
        tokens = self._tokenize_basic(text, language)
        return self._analyze_sentiment(text, language, tokens)
    
    def analyze_emotions(self, text: str, language: str = "auto") -> Dict[str, Any]:
        """Analyze emotions in text."""
        if language == "auto":
            language = self.detect_language(text)
        return self._analyze_emotions(text, language)
    
    def extract_entities(self, text: str, language: str = "auto") -> List[Dict[str, Any]]:
        """Extract named entities."""
        if language == "auto":
            language = self.detect_language(text)
        return self._extract_entities(text, language)
    
    def extract_topics(self, text: str, language: str = "auto", num_topics: int = 3) -> List[str]:
        """Extract main topics."""
        if language == "auto":
            language = self.detect_language(text)
        return self.text_parser.extract_topics(text, language, num_topics)
    
    def get_text_metrics(self, text: str, language: str = "auto") -> Dict[str, Any]:
        """Get comprehensive text metrics."""
        if language == "auto":
            language = self.detect_language(text)
        return self.text_parser.analyze_text_comprehension(text, language)
    
    def translate(self, text: str, source_lang: str, target_lang: str) -> str:
        """
        Translate text (basic translation - for production use an API).
        """
        # Check if we have a direct translation
        translation_key = f"{source_lang}_to_{target_lang}"
        translations = self._translations.get(translation_key, {})
        
        # Try to find direct translation
        if text in translations:
            return translations[text]
        
        # Try word-by-word translation (very basic)
        words = text.split()
        translated_words = []
        for word in words:
            if word in translations:
                translated_words.append(translations[word])
            else:
                translated_words.append(word)
        
        return " ".join(translated_words)
    
    def get_supported_languages(self) -> Dict[str, str]:
        """Get supported languages."""
        return self.supported_languages
    
    def get_engine_stats(self) -> Dict[str, Any]:
        """Get engine statistics."""
        return {
            "supported_languages": list(self.supported_languages.keys()),
            "sentiment_lexicon_size": sum(len(l) for l in self._sentiment_lexicons.values()),
            "emotion_lexicon_size": sum(len(l) for l in self._emotion_lexicons.values()),
            "default_processing_level": self.default_processing_level,
            "has_translations": bool(self._translations)
        }