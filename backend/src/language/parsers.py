# src/language/parsers.py
import re
from typing import Dict, Any, List, Tuple, Optional, Set
from dataclasses import dataclass, field, asdict
from enum import Enum
from collections import Counter
import logging
import unicodedata
from datetime import datetime

logger = logging.getLogger(__name__)


class LanguageCode(str, Enum):
    """Supported language codes."""
    ARABIC = "ar"
    DARIJA = "darija"
    ENGLISH = "en"
    FRENCH = "fr"
    MIXED = "mixed"
    UNKNOWN = "unknown"


class QuestionType(str, Enum):
    """Types of questions detected."""
    YES_NO = "yes_no"
    WH = "wh"
    CHOICE = "choice"
    RHETORICAL = "rhetorical"
    TAG = "tag"
    INDIRECT = "indirect"
    COMPLEX = "complex"


@dataclass
class ParsedText:
    """Structured representation of parsed text."""
    text: str
    language: str
    sentences: List[str]
    words: List[str]
    questions: List[Dict[str, Any]]
    keywords: List[str]
    entities: Dict[str, List[str]]
    sentiment: Dict[str, float]
    complexity: Dict[str, Any]
    metrics: Dict[str, Any]
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())


@dataclass
class TokenInfo:
    """Information about a token."""
    text: str
    type: str
    position: int
    length: int
    is_stopword: bool
    is_question_marker: bool
    is_sentiment_word: bool
    language: str
    normalized: str


class LanguageDetector:
    """
    Advanced language detector with support for multiple languages and dialects.
    
    Features:
    - Multi-language detection (Arabic, Darija, English, French)
    - Statistical and keyword-based detection
    - Code-switching detection
    - Confidence scoring
    - Special character detection
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the language detector.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.LanguageDetector")
        
        # Initialize language patterns
        self._patterns = self._initialize_patterns()
        self._confidence_threshold = self.config.get("confidence_threshold", 0.6)
        self._min_text_length = self.config.get("min_text_length", 5)
        
        # Common stopwords per language
        self._stopwords = self._initialize_stopwords()
        
        # Character sets per language
        self._char_sets = self._initialize_char_sets()
    
    def _initialize_patterns(self) -> Dict[str, Dict[str, List[str]]]:
        """Initialize comprehensive language patterns."""
        return {
            "ar": {
                "keywords": [
                    "ال", "في", "من", "إلى", "على", "عن", "أن", "هذا", "ذلك", "كان",
                    "لم", "سوف", "قد", "كل", "بعض", "أي", "بين", "مع", "حتى", "إذا",
                    "فان", "لكن", "ولا", "أيضاً", "عند", "لدى", "بعد", "قبل", "خلال"
                ],
                "prefixes": ["ال", "بال", "كال", "فال", "وال"],
                "suffixes": ["ون", "ين", "ات", "ون", "يات"],
                "char_pattern": "[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]",
                "diacritics": "[\u064B-\u065F\u0670]"
            },
            "darija": {
                "keywords": [
                    "كت", "كا", "باش", "واش", "شنو", "كيفاش", "علاش", "ملي", "دابا",
                    "غادي", "هاد", "هذاك", "دوك", "شي", "حتى", "فاش", "تما", "هنا",
                    "بزاف", "شوية", "فوقاش", "مكاينش", "ولا", "واخا"
                ],
                "prefixes": ["ك", "ت", "ن", "ي"],
                "suffixes": ["ش", "كم", "ها", "هم"],
                "char_pattern": "[\u0600-\u06FF\u0750-\u077F]"
            },
            "en": {
                "keywords": [
                    "the", "and", "for", "with", "that", "this", "from", "have",
                    "are", "was", "were", "been", "will", "would", "could", "should",
                    "may", "might", "must", "shall", "can", "does", "did", "has",
                    "had", "being", "through", "about", "against", "between", "through"
                ],
                "prefixes": ["un", "re", "in", "dis", "mis", "over", "under"],
                "suffixes": ["ed", "ing", "ly", "tion", "ness", "ment", "able", "ible"],
                "char_pattern": "[a-zA-Z]"
            },
            "fr": {
                "keywords": [
                    "le", "la", "les", "et", "pour", "avec", "que", "est", "pas",
                    "je", "tu", "il", "elle", "nous", "vous", "ils", "elles", "ont",
                    "ait", "était", "sera", "avoir", "faire", "dire", "voir", "venir",
                    "prendre", "mettre", "vouloir", "pouvoir", "devoir"
                ],
                "prefixes": ["re", "dé", "in", "im", "il", "ir", "non"],
                "suffixes": ["ment", "tion", "sion", "able", "ible", "eux", "euse"],
                "char_pattern": "[a-zA-Z\u00C0-\u017F]"
            }
        }
    
    def _initialize_stopwords(self) -> Dict[str, Set[str]]:
        """Initialize stopwords for each language."""
        return {
            "ar": {
                "ال", "في", "من", "إلى", "على", "عن", "أن", "هذا", "ذلك", "كان",
                "لم", "سوف", "قد", "كل", "بعض", "أي", "بين", "مع", "حتى", "إذا"
            },
            "darija": {
                "كت", "كا", "باش", "واش", "شنو", "كيفاش", "علاش", "ملي", "دابا"
            },
            "en": {
                "the", "and", "for", "with", "that", "this", "from", "have",
                "are", "was", "were", "been", "will", "would", "could"
            },
            "fr": {
                "le", "la", "les", "et", "pour", "avec", "que", "est", "pas"
            }
        }
    
    def _initialize_char_sets(self) -> Dict[str, str]:
        """Initialize character sets for each language."""
        return {
            "ar": "ابتثجحخدذرزسشصضطظعغفقكلمنهوي",
            "darija": "ابتثجحخدذرزسشصضطظعغفقكلمنهوي",
            "en": "abcdefghijklmnopqrstuvwxyz",
            "fr": "abcdefghijklmnopqrstuvwxyzàâäéèêëïîôöùûüÿç"
        }
    
    def detect(self, text: str, return_confidence: bool = False) -> str:
        """
        Detect the language of the text.
        
        Args:
            text: Text to detect language for
            return_confidence: Whether to return confidence score
            
        Returns:
            Language code or tuple of (language, confidence) if return_confidence is True
        """
        if not text or len(text.strip()) < self._min_text_length:
            return ("ar", 1.0) if return_confidence else "ar"
        
        text_lower = text.lower()
        scores = {}
        
        # Calculate scores for each language
        for lang, patterns in self._patterns.items():
            score = 0
            weight = 1.0
            
            # 1. Check for keywords
            for keyword in patterns["keywords"]:
                if keyword in text_lower:
                    score += 0.8
            
            # 2. Check character patterns
            char_pattern = patterns.get("char_pattern", "")
            if char_pattern:
                matches = re.findall(char_pattern, text)
                if matches:
                    score += (len(matches) / len(text)) * 3
            
            # 3. Check for prefixes
            for prefix in patterns.get("prefixes", []):
                if any(text_lower.startswith(p) for p in [prefix]):
                    score += 0.3
            
            # 4. Check for suffixes
            for suffix in patterns.get("suffixes", []):
                if any(text_lower.endswith(s) for s in [suffix]):
                    score += 0.3
            
            # 5. Check for diacritics (Arabic specific)
            if "diacritics" in patterns:
                diacritics = re.findall(patterns["diacritics"], text)
                if diacritics:
                    score += len(diacritics) * 0.2
            
            # Normalize score by text length
            if len(text) > 10:
                score = score / (len(text) / 10)
            
            scores[lang] = round(score, 2)
        
        # Determine best language
        best_lang = max(scores, key=scores.get)
        best_score = scores[best_lang]
        
        # Check if text is mixed
        mixed_score = self._detect_mixed_language(text)
        if mixed_score > 0.5:
            best_lang = "mixed"
        
        # Check confidence
        if best_score < self._confidence_threshold:
            # Fallback to Arabic if confidence is too low
            best_lang = "ar"
            best_score = 0.5
        
        # Log detection results
        self._logger.debug(f"Language detection: {best_lang} (score: {best_score})")
        
        if return_confidence:
            return best_lang, best_score
        
        return best_lang
    
    def _detect_mixed_language(self, text: str) -> float:
        """Detect if text contains mixed languages."""
        # Check for multiple script patterns
        has_arabic = bool(re.search(r'[\u0600-\u06FF]', text))
        has_latin = bool(re.search(r'[a-zA-Z]', text))
        
        if has_arabic and has_latin:
            # Count characters of each script
            arabic_count = len(re.findall(r'[\u0600-\u06FF]', text))
            latin_count = len(re.findall(r'[a-zA-Z]', text))
            total = arabic_count + latin_count
            
            if total > 0:
                ratio = min(arabic_count, latin_count) / total
                return ratio if ratio > 0.2 else 0
        
        return 0
    
    def detect_detailed(self, text: str) -> Dict[str, Any]:
        """Get detailed language detection results."""
        languages = list(self._patterns.keys())
        scores = {}
        
        for lang in languages:
            score = self.detect(text) if self.detect(text) == lang else 0
            scores[lang] = score
        
        # Get confidence for best language
        best_lang = self.detect(text, return_confidence=True)
        if isinstance(best_lang, tuple):
            best_lang, confidence = best_lang
        else:
            confidence = 0.7
        
        return {
            "language": best_lang,
            "confidence": confidence,
            "all_scores": scores,
            "is_mixed": self._detect_mixed_language(text) > 0.3,
            "char_count": len(text),
            "word_count": len(text.split())
        }


class TextParser:
    """
    Advanced text parser with semantic analysis capabilities.
    
    Features:
    - Sentence segmentation
    - Question detection and classification
    - Keyword extraction with scoring
    - Entity extraction
    - Sentiment analysis
    - Text complexity analysis
    - Token analysis
    """
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        Initialize the text parser.
        
        Args:
            config: Configuration dictionary
        """
        self.config = config or {}
        self._logger = logging.getLogger(f"{__name__}.TextParser")
        
        # Initialize language detector
        self.language_detector = LanguageDetector(config)
        
        # Question markers by language
        self._question_markers = self._initialize_question_markers()
        
        # Sentiment lexicons
        self._sentiment_lexicons = self._initialize_sentiment_lexicons()
        
        # Entity patterns
        self._entity_patterns = self._initialize_entity_patterns()
        
        # Complexity thresholds
        self._complexity_thresholds = {
            "low": {"words": 10, "syllables": 1.2},
            "medium": {"words": 25, "syllables": 1.5},
            "high": {"words": 50, "syllables": 1.8}
        }
    
    def _initialize_question_markers(self) -> Dict[str, Dict[str, List[str]]]:
        """Initialize question markers by language and type."""
        return {
            "ar": {
                "yes_no": ["هل", "أ"],
                "wh": ["ما", "ماذا", "كيف", "لماذا", "متى", "أين", "من", "كم"],
                "choice": ["أم", "أو"],
                "rhetorical": ["أليس", "ألا", "ألم"],
                "tag": ["أليس كذلك", "أم لا", "صح"],
                "indirect": ["أريد أن أعرف", "أتساءل", "لا أعرف"]
            },
            "darija": {
                "yes_no": ["واش", "ولا"],
                "wh": ["شنو", "كيفاش", "علاش", "متى", "فين", "شكون", "شحال"],
                "choice": ["ولا", "أو"],
                "rhetorical": ["ماشي", "أماشي"],
                "tag": ["صح", "ولا لا"],
                "indirect": ["بغيت نعرف", "تسولت"]
            },
            "en": {
                "yes_no": ["is", "are", "was", "were", "do", "does", "did", "has", "have", "had", "will"],
                "wh": ["what", "when", "where", "who", "why", "how", "which", "whom", "whose"],
                "choice": ["or"],
                "rhetorical": ["isn't", "aren't", "wasn't", "weren't", "don't", "doesn't"],
                "tag": ["isn't it", "aren't you", "don't you"],
                "indirect": ["i wonder", "i don't know", "i want to know"]
            },
            "fr": {
                "yes_no": ["est-ce", "est-ce que"],
                "wh": ["quoi", "comment", "pourquoi", "quand", "où", "qui", "quel"],
                "choice": ["ou"],
                "rhetorical": ["n'est-ce pas"],
                "tag": ["n'est-ce pas"],
                "indirect": ["je me demande", "je ne sais pas"]
            }
        }
    
    def _initialize_sentiment_lexicons(self) -> Dict[str, Dict[str, float]]:
        """Initialize sentiment lexicons."""
        return {
            "ar": {
                "سعيد": 0.8, "فرح": 0.7, "جميل": 0.6, "رائع": 0.7, "ممتاز": 0.8,
                "حزين": -0.7, "خائف": -0.6, "قلق": -0.5, "متعجب": 0.3, "مندهش": 0.4,
                "محبط": -0.8, "متفائل": 0.7, "متحمس": 0.6, "مكتئب": -0.9
            },
            "en": {
                "happy": 0.8, "glad": 0.7, "beautiful": 0.6, "wonderful": 0.7, "excellent": 0.8,
                "sad": -0.7, "afraid": -0.6, "worried": -0.5, "surprised": 0.3, "amazed": 0.4,
                "frustrated": -0.8, "optimistic": 0.7, "excited": 0.6, "depressed": -0.9
            },
            "fr": {
                "heureux": 0.8, "content": 0.7, "beau": 0.6, "merveilleux": 0.7, "excellent": 0.8,
                "triste": -0.7, "peur": -0.6, "inquiet": -0.5, "surpris": 0.3, "étonné": 0.4,
                "frustré": -0.8, "optimiste": 0.7, "excité": 0.6, "déprimé": -0.9
            }
        }
    
    def _initialize_entity_patterns(self) -> Dict[str, Dict[str, str]]:
        """Initialize entity extraction patterns."""
        return {
            "ar": {
                "person": r"السيد|الدكتور|الأستاذ|الأستاذة|المهندس",
                "place": r"مدينة|قرية|دولة|محلة|شارع",
                "date": r"(\d{1,2}\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)\s+\d{2,4})",
                "number": r"\b\d+\b",
                "email": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
                "url": r"(https?://[^\s]+)|(www\.[^\s]+)"
            },
            "en": {
                "person": r"Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.",
                "place": r"city|town|country|street|avenue",
                "date": r"\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{2,4}",
                "number": r"\b\d+\b",
                "email": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
                "url": r"(https?://[^\s]+)|(www\.[^\s]+)"
            }
        }
    
    def parse(self, text: str, language: str = "auto") -> Dict[str, Any]:
        """
        Parse text with comprehensive analysis.
        
        Args:
            text: Text to parse
            language: Language code or "auto" for automatic detection
            
        Returns:
            Dictionary with parsed data
        """
        try:
            # Detect language if auto
            if language == "auto":
                language = self.language_detector.detect(text)
            
            # Parse text
            parsed = ParsedText(
                text=text,
                language=language,
                sentences=self._split_sentences(text, language),
                words=self._tokenize(text, language),
                questions=[],
                keywords=[],
                entities={},
                sentiment={},
                complexity={},
                metrics={}
            )
            
            # Extract questions
            parsed.questions = self._extract_questions(parsed.sentences, language)
            
            # Extract keywords
            parsed.keywords = self.extract_keywords(text, language)
            
            # Extract entities
            parsed.entities = self._extract_entities(text, language)
            
            # Analyze sentiment
            parsed.sentiment = self._analyze_sentiment(text, parsed.words, language)
            
            # Analyze complexity
            parsed.complexity = self._analyze_complexity(parsed.words, parsed.sentences, language)
            
            # Calculate metrics
            parsed.metrics = self._calculate_metrics(parsed)
            
            # Convert to dict
            return asdict(parsed)
            
        except Exception as e:
            self._logger.error(f"Error parsing text: {str(e)}")
            return {
                "error": str(e),
                "text": text,
                "language": language,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _split_sentences(self, text: str, language: str) -> List[str]:
        """Split text into sentences."""
        if language in ["ar", "darija"]:
            # Arabic sentence boundaries
            sentences = re.split(r'[.؟!]\s*', text)
        else:
            # Western sentence boundaries
            sentences = re.split(r'[.!?]\s*', text)
        
        # Filter empty sentences
        sentences = [s.strip() for s in sentences if s.strip()]
        
        # Handle abbreviations and acronyms
        if language in ["en", "fr"]:
            sentences = self._merge_abbreviations(sentences)
        
        return sentences
    
    def _merge_abbreviations(self, sentences: List[str]) -> List[str]:
        """Merge sentences that were incorrectly split by abbreviations."""
        # Common abbreviations
        abbrs = ["Dr.", "Mr.", "Mrs.", "Ms.", "Prof.", "Sr.", "Jr.", "e.g.", "i.e.", "etc."]
        
        merged = []
        i = 0
        while i < len(sentences):
            if i < len(sentences) - 1:
                # Check if current sentence ends with abbreviation
                current = sentences[i]
                if any(current.endswith(abbr) for abbr in abbrs):
                    # Merge with next sentence
                    merged.append(current + ". " + sentences[i + 1])
                    i += 2
                    continue
            merged.append(sentences[i])
            i += 1
        
        return merged
    
    def _tokenize(self, text: str, language: str) -> List[str]:
        """Tokenize text into words."""
        # Remove diacritics for Arabic
        if language in ["ar", "darija"]:
            text = self._remove_diacritics(text)
        
        # Tokenize
        tokens = re.findall(r'\b\w+\b', text)
        
        # Normalize tokens
        tokens = [self._normalize_token(t, language) for t in tokens]
        
        return [t for t in tokens if t]  # Remove empty tokens
    
    def _remove_diacritics(self, text: str) -> str:
        """Remove Arabic diacritics."""
        return re.sub(r'[\u064B-\u065F\u0670]', '', text)
    
    def _normalize_token(self, token: str, language: str) -> str:
        """Normalize a token."""
        token = token.lower()
        
        if language in ["ar", "darija"]:
            # Normalize Arabic characters
            token = token.replace('أ', 'ا')
            token = token.replace('إ', 'ا')
            token = token.replace('آ', 'ا')
            token = token.replace('ة', 'ه')
            token = token.replace('ى', 'ي')
        
        return token
    
    def _extract_questions(
        self,
        sentences: List[str],
        language: str
    ) -> List[Dict[str, Any]]:
        """Extract and classify questions."""
        questions = []
        markers = self._question_markers.get(language, self._question_markers["ar"])
        
        for sentence in sentences:
            if not sentence:
                continue
            
            sentence_lower = sentence.lower()
            q_type = None
            confidence = 0.0
            
            # Check for question markers
            for qtype, qmarkers in markers.items():
                for marker in qmarkers:
                    if marker in sentence_lower:
                        q_type = qtype
                        confidence = 0.8
                        break
                if q_type:
                    break
            
            # Check for question marks
            if not q_type:
                if any(question_mark in sentence for question_mark in ["؟", "?"]):
                    q_type = QuestionType.YES_NO.value
                    confidence = 0.6
            
            # Check for indirect questions
            if not q_type:
                indirect_markers = markers.get("indirect", [])
                for marker in indirect_markers:
                    if marker in sentence_lower:
                        q_type = QuestionType.INDIRECT.value
                        confidence = 0.7
                        break
            
            if q_type:
                questions.append({
                    "text": sentence,
                    "type": q_type,
                    "confidence": confidence,
                    "language": language
                })
        
        return questions
    
    def extract_keywords(self, text: str, language: str = "auto") -> List[str]:
        """Extract keywords with scoring."""
        if language == "auto":
            language = self.language_detector.detect(text)
        
        # Tokenize
        words = self._tokenize(text, language)
        
        # Get stopwords
        stopwords = self.language_detector._stopwords.get(language, set())
        
        # Count word frequency
        word_counts = Counter(words)
        
        # Filter and score
        keywords = []
        for word, count in word_counts.items():
            if word not in stopwords and len(word) > 2:
                # Calculate score based on frequency and length
                score = count * (1 + min(len(word) / 10, 0.5))
                keywords.append((word, score))
        
        # Sort by score
        keywords.sort(key=lambda x: x[1], reverse=True)
        
        # Return top keywords
        return [word for word, _ in keywords[:15]]
    
    def _extract_entities(self, text: str, language: str) -> Dict[str, List[str]]:
        """Extract named entities from text."""
        entities = {}
        patterns = self._entity_patterns.get(language, self._entity_patterns["ar"])
        
        for entity_type, pattern in patterns.items():
            matches = re.findall(pattern, text)
            if matches:
                # Handle tuple matches
                if isinstance(matches[0], tuple):
                    matches = [m[0] for m in matches if m[0]]
                entities[entity_type] = list(set(matches))[:10]  # Limit to 10
        
        return entities
    
    def _analyze_sentiment(self, text: str, words: List[str], language: str) -> Dict[str, float]:
        """Analyze sentiment of the text."""
        lexicon = self._sentiment_lexicons.get(language, self._sentiment_lexicons["ar"])
        
        sentiment_score = 0.0
        sentiment_words = []
        word_count = 0
        
        for word in words:
            if word in lexicon:
                sentiment_score += lexicon[word]
                sentiment_words.append(word)
                word_count += 1
        
        # Normalize
        if word_count > 0:
            sentiment_score = sentiment_score / word_count
        
        # Clamp between -1 and 1
        sentiment_score = max(-1.0, min(1.0, sentiment_score))
        
        # Determine sentiment category
        if sentiment_score > 0.3:
            category = "positive"
        elif sentiment_score < -0.3:
            category = "negative"
        else:
            category = "neutral"
        
        return {
            "score": round(sentiment_score, 3),
            "category": category,
            "word_count": word_count,
            "confidence": min(1.0, word_count / 10) if word_count > 0 else 0.0
        }
    
    def _analyze_complexity(
        self,
        words: List[str],
        sentences: List[str],
        language: str
    ) -> Dict[str, Any]:
        """Analyze text complexity."""
        if not words:
            return {"level": "low", "score": 0.0}
        
        # Calculate metrics
        avg_word_length = sum(len(w) for w in words) / len(words) if words else 0
        avg_sentence_length = len(words) / len(sentences) if sentences else 0
        
        # Calculate complexity score
        complexity_score = (
            min(avg_sentence_length / 20, 1.0) * 0.5 +
            min(avg_word_length / 8, 1.0) * 0.3 +
            min(len(self._extract_questions(sentences, language)) / 3, 1.0) * 0.2
        )
        
        # Determine level
        if complexity_score < 0.4:
            level = "low"
        elif complexity_score < 0.7:
            level = "medium"
        else:
            level = "high"
        
        return {
            "level": level,
            "score": round(complexity_score, 3),
            "avg_word_length": round(avg_word_length, 2),
            "avg_sentence_length": round(avg_sentence_length, 2),
            "sentence_count": len(sentences),
            "word_count": len(words)
        }
    
    def _calculate_metrics(self, parsed: ParsedText) -> Dict[str, Any]:
        """Calculate text metrics."""
        return {
            "word_count": len(parsed.words),
            "sentence_count": len(parsed.sentences),
            "question_count": len(parsed.questions),
            "keyword_count": len(parsed.keywords),
            "entity_count": sum(len(v) for v in parsed.entities.values()),
            "unique_words": len(set(parsed.words)),
            "lexical_density": len(set(parsed.words)) / len(parsed.words) if parsed.words else 0,
            "average_word_length": sum(len(w) for w in parsed.words) / len(parsed.words) if parsed.words else 0
        }
    
    def extract_topics(self, text: str, language: str = "auto", num_topics: int = 3) -> List[str]:
        """Extract main topics from text."""
        if language == "auto":
            language = self.language_detector.detect(text)
        
        # Get keywords
        keywords = self.extract_keywords(text, language)
        
        # Simple topic extraction based on keyword frequency
        # This is a simplified version - in production, use more sophisticated methods
        topics = []
        topic_keywords = {
            "العمل": ["عمل", "وظيفة", "مهنة", "شركة", "مشروع", "مهندس"],
            "العلاقات": ["علاقة", "حب", "زواج", "صديق", "عائلة", "شريك"],
            "الصحة": ["صحة", "رياضة", "نوم", "أكل", "مرض", "طاقة"],
            "المال": ["مال", "ثروة", "استثمار", "راتب", "ادخار"],
            "التطور": ["تطور", "نمو", "تعلم", "تحسين", "مهارات"],
            "المستقبل": ["مستقبل", "غداً", "أمل", "طموح", "هدف"],
            "الروحانية": ["روح", "إيمان", "تأمل", "سلام", "قلب"]
        }
        
        # Score each topic
        topic_scores = {}
        for topic, topic_keywords_list in topic_keywords.items():
            score = sum(1 for kw in keywords if kw in topic_keywords_list)
            if score > 0:
                topic_scores[topic] = score
        
        # Get top topics
        sorted_topics = sorted(topic_scores.items(), key=lambda x: x[1], reverse=True)
        return [topic for topic, _ in sorted_topics[:num_topics]]
    
    def analyze_text_comprehension(self, text: str, language: str = "auto") -> Dict[str, Any]:
        """Analyze text comprehension difficulty."""
        parsed = self.parse(text, language)
        
        if isinstance(parsed, dict) and "error" in parsed:
            return {"error": parsed["error"]}
        
        # Calculate various indicators
        metrics = parsed.get("metrics", {})
        complexity = parsed.get("complexity", {})
        
        # Determine comprehension level
        word_count = metrics.get("word_count", 0)
        unique_words = metrics.get("unique_words", 0)
        lexical_density = metrics.get("lexical_density", 0)
        avg_sentence_length = complexity.get("avg_sentence_length", 0)
        avg_word_length = complexity.get("avg_word_length", 0)
        
        # Simple readability score (custom)
        readability_score = 100 - (
            avg_sentence_length * 1.5 +
            avg_word_length * 2 +
            (lexical_density * 20)
        ) / 2
        
        readability_score = max(0, min(100, readability_score))
        
        # Level classification
        if readability_score > 70:
            readability_level = "easy"
        elif readability_score > 40:
            readability_level = "medium"
        else:
            readability_level = "difficult"
        
        return {
            "readability_score": round(readability_score, 2),
            "level": readability_level,
            "word_count": word_count,
            "unique_words": unique_words,
            "lexical_density": round(lexical_density, 3),
            "avg_sentence_length": round(avg_sentence_length, 2),
            "avg_word_length": round(avg_word_length, 2),
            "complexity_level": complexity.get("level", "medium"),
            "question_count": metrics.get("question_count", 0)
        }


# Convenience functions
def detect_language(text: str) -> str:
    """Quick language detection."""
    detector = LanguageDetector()
    return detector.detect(text)


def parse_text(text: str, language: str = "auto") -> Dict[str, Any]:
    """Quick text parsing."""
    parser = TextParser()
    return parser.parse(text, language)


def extract_keywords(text: str, language: str = "auto") -> List[str]:
    """Quick keyword extraction."""
    parser = TextParser()
    return parser.extract_keywords(text, language)