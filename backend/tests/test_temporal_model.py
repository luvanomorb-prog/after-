from datetime import datetime
from types import SimpleNamespace
import unittest

from src.services.temporal_model import build_digital_self, build_scenarios, build_temporal_dna


class TemporalModelTests(unittest.TestCase):
    def setUp(self):
        self.twin = SimpleNamespace(id="twin-1", user_id="user-1", updated_at=datetime(2026, 1, 1))
        self.memories = [
            SimpleNamespace(id="memory-goal", memory_type="onboarding_answer", content="Build a sustainable studio", importance=2,
                            timestamp=datetime(2026, 1, 1), context={"question_id": "q1"}),
            SimpleNamespace(id="memory-value", memory_type="onboarding_answer", content="Independence", importance=2,
                            timestamp=datetime(2026, 1, 1), context={"question_id": "q2"}),
        ]

    def test_real_memory_is_preserved_with_provenance(self):
        digital_self = build_digital_self(self.twin, self.memories)
        self.assertEqual(digital_self["memories"][0]["origin"], "REALITY")
        self.assertEqual(digital_self["memories"][0]["source"], "USER")
        self.assertEqual(digital_self["identity"]["dimensions"][0]["value"], "Build a sustainable studio")

    def test_future_dna_is_labelled_as_simulation(self):
        dna = build_temporal_dna(build_digital_self(self.twin, self.memories), 2040)
        self.assertEqual(dna["metadata"]["realityType"], "simulated")
        self.assertTrue(all(d["origin"] == "SIMULATION" for d in dna["dimensions"]))

    def test_scenarios_do_not_claim_probability_or_real_memories(self):
        scenarios = build_scenarios(build_digital_self(self.twin, self.memories), 2040)
        self.assertEqual({scenario["type"] for scenario in scenarios}, {"current", "optimistic", "difficult", "unexpected", "chosen"})
        self.assertTrue(all(scenario["origin"] == "SIMULATION" and scenario["memories"] == [] for scenario in scenarios))
        self.assertTrue(all("probability" not in scenario for scenario in scenarios))


if __name__ == "__main__":
    unittest.main()
