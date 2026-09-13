"""Canonical, deterministic temporal model built from persisted real-user memory."""
from __future__ import annotations

from datetime import datetime
from typing import Any
import hashlib

from src.models.digital_twin import DigitalTwin
from src.models.memory_graph import MemoryNode


QUESTION_CATEGORY = {
    "q1": "goal", "q2": "value", "q3": "identity", "q4": "fear", "q5": "desired_future",
}


def _memory_record(memory: MemoryNode) -> dict[str, Any]:
    context = memory.context or {}
    return {
        "id": memory.id,
        "type": QUESTION_CATEGORY.get(context.get("question_id"), memory.memory_type),
        "content": memory.content,
        "source": "USER",
        "origin": "REALITY",
        "confidenceState": "KNOWN",
        "importance": memory.importance,
        "emotionalSignificance": "MEDIUM",
        "createdAt": memory.timestamp.isoformat(),
        "updatedAt": memory.timestamp.isoformat(),
        "questionId": context.get("question_id"),
    }


def build_digital_self(twin: DigitalTwin, memories: list[MemoryNode]) -> dict[str, Any]:
    records = [_memory_record(memory) for memory in memories]
    by_question = {record["questionId"]: record for record in records if record["questionId"]}
    dimensions = []
    for question_id, label, category in (
        ("q1", "Goals", "goals"), ("q2", "Values", "values"), ("q3", "Identity", "identity"),
        ("q4", "Fears", "fears"), ("q5", "Desired future", "timeline"),
    ):
        record = by_question.get(question_id)
        dimensions.append({
            "id": question_id,
            "name": label,
            "category": category,
            "value": record["content"] if record else "NOT ENOUGH INFORMATION",
            "state": "KNOWN" if record else "UNKNOWN",
            "evidenceIds": [record["id"]] if record else [],
        })
    return {
        "id": twin.id,
        "userId": twin.user_id,
        "version": f"v{max(1, twin.onboarding_progress)}",
        "updatedAt": twin.updated_at.isoformat(),
        "identity": {"name": twin.name or "NOT PROVIDED", "dimensions": dimensions},
        "memories": records,
        "source": "REALITY",
    }


def build_temporal_dna(digital_self: dict[str, Any], target_year: int) -> dict[str, Any]:
    now = datetime.now().year
    reality_type = "CURRENT" if target_year == now else "HISTORICAL" if target_year < now else "SIMULATED"
    dimensions = []
    evidences = digital_self["memories"]
    for dimension in digital_self["identity"]["dimensions"]:
        is_simulated = reality_type == "SIMULATED"
        dimensions.append({
            **dimension,
            "year": target_year,
            "source": "INFERENCE" if is_simulated and dimension["state"] == "KNOWN" else "USER",
            "origin": "SIMULATION" if is_simulated else "REALITY",
            "confidence": "INFERRED" if is_simulated and dimension["state"] == "KNOWN" else dimension["state"],
        })
    return {
        "digitalSelfId": digital_self["id"], "currentYear": target_year, "dimensions": dimensions,
        "coreIdentity": [d["name"] for d in dimensions if d["state"] == "KNOWN"] or ["NOT ENOUGH INFORMATION"],
        "evidences": evidences,
        "evidenceConnections": [{"dimensionId": d["id"], "evidenceId": evidence_id, "relationship": "user_provided"} for d in dimensions for evidence_id in d["evidenceIds"]],
        "changeLog": [], "scenarioFingerprints": [],
        "metadata": {"version": digital_self["version"], "realityType": reality_type.lower(), "realityLabel": reality_type, "basedOn": "REAL USER MEMORY", "generatedAt": datetime.utcnow().isoformat()},
    }


def build_scenarios(digital_self: dict[str, Any], target_year: int) -> list[dict[str, Any]]:
    known = [d for d in digital_self["identity"]["dimensions"] if d["state"] == "KNOWN"]
    fingerprint_seed = "|".join(d["value"] for d in known)
    scenarios = []
    definitions = [
        ("current", "Current trajectory", "Continue the current pattern under current conditions."),
        ("optimistic", "Opportunity-focused path", "Assumes sustained effort toward stated goals and supportive conditions."),
        ("difficult", "Constraint-focused path", "Assumes obstacles or reduced capacity while values remain important."),
        ("unexpected", "Changed-context path", "Assumes an external change; its outcome is explicitly uncertain."),
        ("chosen", "User-selected path", "Requires the user to state or edit assumptions before treating it as active."),
    ]
    for scenario_type, name, description in definitions:
        scenario_id = hashlib.sha256(f"{digital_self['id']}:{target_year}:{scenario_type}:{fingerprint_seed}".encode()).hexdigest()[:16]
        assumptions = ["Based on current user-provided answers."]
        if scenario_type == "optimistic": assumptions.append("The user can maintain effort and receives adequate support.")
        if scenario_type == "difficult": assumptions.append("External constraints may limit available time or resources.")
        if scenario_type == "unexpected": assumptions.append("A material environmental change occurs; details are unknown.")
        scenarios.append({
            "id": scenario_id, "type": scenario_type, "name": name, "description": description,
            "startingState": digital_self["id"], "assumptions": assumptions,
            "events": [], "timeline": [{"year": target_year, "summary": "Simulated horizon; no event is factual.", "origin": "SIMULATION"}],
            "identityDelta": [{"dimension": d["name"], "state": "INFERRED" if d["state"] == "KNOWN" else "UNKNOWN"} for d in known],
            "tradeoffs": ["Tradeoffs cannot be determined without additional user decisions."],
            "risks": ["Outcome depends on conditions not known to AFTER."], "unknownVariables": ["Environment", "resources", "other people"],
            "memories": [], "decisions": [], "outcomes": {"state": "UNCERTAIN"},
            "fingerprint": scenario_id, "createdAt": datetime.utcnow().isoformat(), "origin": "SIMULATION",
        })
    return scenarios
