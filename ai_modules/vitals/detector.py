from dataclasses import dataclass
from datetime import datetime
from typing import Iterable


@dataclass(frozen=True)
class VitalObservation:
    patient_id: str
    heart_rate: float
    spo2: float
    systolic: float
    diastolic: float
    respiratory_rate: float
    temperature: float
    timestamp: datetime


@dataclass(frozen=True)
class DetectionResult:
    detected: bool
    severity: str
    reason: str
    abnormal_signals: tuple[str, ...]
    method: str = "illustrative-rule-baseline"
    confidence: float = 0.0


class RuleBasedVitalDetector:
    """Illustrative thresholds for the demo only. Not validated for clinical use."""

    def __init__(self) -> None:
        self.heart_rate_range = (50.0, 110.0)
        self.spo2_min = 92.0
        self.systolic_range = (90.0, 160.0)
        self.diastolic_range = (60.0, 100.0)
        self.respiratory_rate_range = (10.0, 24.0)
        self.temperature_range = (35.5, 38.2)

    def detect(self, observation: VitalObservation) -> DetectionResult:
        abnormal: list[str] = []
        if observation.heart_rate < self.heart_rate_range[0] or observation.heart_rate > self.heart_rate_range[1]:
            abnormal.append("heart rate outside illustrative range")
        if observation.spo2 < self.spo2_min:
            abnormal.append("SpO2 below illustrative minimum")
        if observation.systolic < self.systolic_range[0] or observation.systolic > self.systolic_range[1]:
            abnormal.append("systolic pressure outside illustrative range")
        if observation.diastolic < self.diastolic_range[0] or observation.diastolic > self.diastolic_range[1]:
            abnormal.append("diastolic pressure outside illustrative range")
        if observation.respiratory_rate < self.respiratory_rate_range[0] or observation.respiratory_rate > self.respiratory_rate_range[1]:
            abnormal.append("respiratory rate outside illustrative range")
        if observation.temperature < self.temperature_range[0] or observation.temperature > self.temperature_range[1]:
            abnormal.append("temperature outside illustrative range")

        if len(abnormal) == 0:
            return DetectionResult(False, "Stable", "No illustrative threshold was exceeded.", ())
        severity = "Critical" if len(abnormal) >= 3 or "SpO2 below illustrative minimum" in abnormal else "Attention Required"
        confidence = min(0.95, 0.55 + 0.10 * len(abnormal))
        reason = "Illustrative rule baseline detected: " + "; ".join(abnormal) + "."
        return DetectionResult(True, severity, reason, tuple(abnormal), confidence=confidence)


def summarize_recent(observations: Iterable[VitalObservation]) -> dict:
    items = list(observations)
    if not items:
        return {"trend": "No readings"}
    first, last = items[0], items[-1]
    return {
        "heart_rate_change": round(last.heart_rate - first.heart_rate, 1),
        "spo2_change": round(last.spo2 - first.spo2, 1),
        "reading_count": len(items),
    }
