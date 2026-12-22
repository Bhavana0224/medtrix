import asyncio
import random
from datetime import datetime
from pathlib import Path
import sys

from fastapi import WebSocket
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Patient, Priority, VitalReading

PARENT_DIR = Path(__file__).resolve().parents[3]
if str(PARENT_DIR) not in sys.path:
    sys.path.insert(0, str(PARENT_DIR))
from ai_modules.vitals.detector import RuleBasedVitalDetector, VitalObservation


class ConnectionManager:
    def __init__(self) -> None:
        self.active: set[WebSocket] = set()
        self.running = True

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active.add(websocket)

    def disconnect(self, websocket: WebSocket) -> None:
        self.active.discard(websocket)

    async def broadcast(self, message: dict) -> None:
        disconnected: list[WebSocket] = []
        for websocket in self.active:
            try:
                await websocket.send_json(message)
            except Exception:
                disconnected.append(websocket)
        for websocket in disconnected:
            self.active.discard(websocket)


manager = ConnectionManager()
detector = RuleBasedVitalDetector()


def generate_reading(patient: Patient) -> dict:
    scenario_offset = 12 if patient.priority == Priority.CRITICAL else 3
    return {
        "heart_rate": round(random.uniform(68, 102) + scenario_offset * random.uniform(-0.15, 0.35), 1),
        "spo2": round(random.uniform(93.5, 99.0) - scenario_offset * random.uniform(0.03, 0.12), 1),
        "systolic": round(random.uniform(112, 145) + scenario_offset, 1),
        "diastolic": round(random.uniform(72, 92) + scenario_offset * 0.35, 1),
        "respiratory_rate": round(random.uniform(14, 22) + scenario_offset * 0.12, 1),
        "temperature": round(random.uniform(36.4, 37.8) + scenario_offset * 0.01, 1),
    }


async def simulation_loop() -> None:
    while True:
        await asyncio.sleep(5)
        if not manager.running:
            continue
        db: Session = SessionLocal()
        try:
            patients = db.query(Patient).filter(Patient.is_monitoring.is_(True)).all()
            for patient in patients:
                values = generate_reading(patient)
                reading = VitalReading(patient_id=patient.id, **values)
                db.add(reading)
                db.flush()

                observation = VitalObservation(
                    patient_id=patient.id,
                    heart_rate=values["heart_rate"],
                    spo2=values["spo2"],
                    systolic=values["systolic"],
                    diastolic=values["diastolic"],
                    respiratory_rate=values["respiratory_rate"],
                    temperature=values["temperature"],
                    timestamp=datetime.utcnow(),
                )
                detection = detector.detect(observation)
                await manager.broadcast({
                    "type": "vital_update",
                    "patient_id": patient.id,
                    "readings": values,
                    "timestamp": observation.timestamp.isoformat(),
                    "detection": {
                        "detected": detection.detected,
                        "severity": detection.severity,
                        "reason": detection.reason,
                        "abnormal_signals": detection.abnormal_signals,
                        "method": detection.method,
                        "confidence": detection.confidence,
                    },
                })
            db.commit()
        finally:
            db.close()
