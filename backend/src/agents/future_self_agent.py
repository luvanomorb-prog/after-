from typing import Any, Dict, List


class FutureSelfAgent:
    """Generates clearly labelled, per-user simulated Future Self responses."""

    def __init__(self) -> None:
        self._phases: Dict[str, str] = {}

    async def initialize(
        self, digital_twin: Any, target_age: int, path_type: str
    ) -> Dict[str, Any]:
        return {
            "name": f"{digital_twin.name or 'أنت'} في مسار محتمل",
            "age": target_age,
            "path_type": path_type,
            "traits": self._generate_traits(digital_twin, target_age),
            "life_areas": self._generate_life_areas(digital_twin),
            "disclaimer": "هذه محاكاة لمسار محتمل مبنية على معلومات وافتراضات حالية.",
        }

    async def start_conversation(self, digital_twin: Any, scenario_type: str = "current", target_year: int | None = None) -> Dict[str, Any]:
        self._phases[digital_twin.id] = "greeting"
        return {
            "greeting": f"مرحباً {digital_twin.name or 'صديقي'}! أنا محاكاة لأحد مساراتك المحتملة. ما الذي تود استكشافه؟",
            "wisdom_quote": "كل خطوة اليوم قد تؤثر في المسارات المحتملة لاحقاً.",
            "suggestions": ["اسألني عن تحدياتك", "تحدث عن أهدافك", "استكشف قراراً مهماً"],
            "scenario_context": {"type": scenario_type, "target_year": target_year, "origin": "SIMULATION"},
        }

    async def process_message(self, digital_twin: Any, message: str) -> Dict[str, Any]:
        if "وداع" in message or "شكر" in message:
            self._phases[digital_twin.id] = "farewell"
            return {
                "response": self._generate_response(message),
                "phase": "farewell",
                "suggestions": [],
                "is_farewell": True,
            }

        return {
            "response": self._generate_response(message),
            "phase": self._phases.get(digital_twin.id, "reflection"),
            "suggestions": ["اسأل عن المسارات المحتملة", "تحدث عن قراراتك", "اطلب منظوراً مختلفاً"],
            "is_farewell": False,
        }

    async def generate_return_ritual(self, digital_twin: Any) -> Dict[str, Any]:
        self._phases.pop(digital_twin.id, None)
        return {
            "ritual": f"خذ نفساً عميقاً وتذكر أن {digital_twin.name or 'أنت'} اليوم يملك خيارات تؤثر في المسارات المحتملة.",
            "summary": "هذه محاكاة مبنية على افتراضات حالية وليست تنبؤاً مؤكداً.",
        }

    def _generate_traits(self, digital_twin: Any, target_age: int) -> List[str]:
        traits = ["حكيم", "متوازن", "متفائل"]
        if target_age > 50:
            traits.append("مجرب")
        if getattr(digital_twin, "goals", None):
            traits.append("طموح")
        return traits

    def _generate_life_areas(self, digital_twin: Any) -> Dict[str, str]:
        return {
            "العمل": "مسار قابل للاستكشاف",
            "العلاقات": "نتائج محتملة تعتمد على الخيارات",
            "الصحة": "مجال يحتاج إلى معلومات إضافية",
            "التطور": "يتأثر بالممارسة والظروف",
        }

    def _generate_response(self, message: str) -> str:
        return "هذا سؤال مهم. في هذا المسار المُحاكى، يمكن أن يساعدك التفكير في خياراتك الحالية، وما نعرفه وما يزال غير مؤكد."
