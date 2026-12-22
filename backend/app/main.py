from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import asyncio

from app.api.alerts import router as alerts_router
from app.api.auth import router as auth_router
from app.api.patients import router as patients_router
from app.api.vitals import router as vitals_router
from app.api.wards import router as wards_router
from app.api.simulation import router as simulation_router
from app.core.config import get_settings
from app.core.security import hash_password
from app.database import Base, SessionLocal, engine
from app.models import Alert, AlertStatus, Patient, Priority, Role, User, Ward
from app.services.simulation import simulation_loop


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed_database()
    task = asyncio.create_task(simulation_loop())
    try:
        yield
    finally:
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass


app = FastAPI(
    title="Medtrix AI API",
    description="Demonstration patient monitoring API. No real clinical data or decisions.",
    version="0.2.0",
    lifespan=lifespan,
)
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(patients_router, prefix="/api")
app.include_router(vitals_router, prefix="/api")
app.include_router(alerts_router, prefix="/api")
app.include_router(wards_router, prefix="/api")
app.include_router(simulation_router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok", "mode": "simulation", "database": "configured"}


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            users = [
                User(name="Alex Morgan", email="admin@medtrix.demo", hashed_password=hash_password("medtrix123"), role=Role.ADMINISTRATOR),
                User(name="Dr. Maya Patel", email="doctor@medtrix.demo", hashed_password=hash_password("medtrix123"), role=Role.DOCTOR),
                User(name="Sarah Collins", email="nurse@medtrix.demo", hashed_password=hash_password("medtrix123"), role=Role.NURSE),
            ]
            db.add_all(users)
            db.flush()

            wards = [
                Ward(name="Cardiology", total_beds=24),
                Ward(name="General Ward", total_beds=32),
                Ward(name="Neurology", total_beds=18),
                Ward(name="Orthopedics", total_beds=20),
                Ward(name="ICU", total_beds=12),
            ]
            db.add_all(wards)
            db.flush()
            doctors = db.query(User).filter(User.role == Role.DOCTOR).all()
            nurses = db.query(User).filter(User.role == Role.NURSE).all()

            patient_rows = [
                ("P-1001", "Eleanor Davis", 68, "Female", "ICU-04", "04", wards[4].id, Priority.CRITICAL),
                ("P-1002", "Robert Wilson", 74, "Male", "GW-12", "12", wards[1].id, Priority.ATTENTION),
                ("P-1003", "Sophia Martinez", 52, "Female", "N-08", "08", wards[2].id, Priority.STABLE),
                ("P-1004", "William Brown", 61, "Male", "C-06", "06", wards[0].id, Priority.OBSERVATION),
                ("P-1005", "Mia Thompson", 45, "Female", "GW-09", "09", wards[1].id, Priority.STABLE),
                ("P-1006", "Henry Clark", 70, "Male", "O-03", "03", wards[3].id, Priority.ATTENTION),
            ]
            for patient_id, name, age, gender, room, bed, ward_id, priority in patient_rows:
                db.add(Patient(
                    id=patient_id,
                    name=name,
                    age=age,
                    gender=gender,
                    room=room,
                    bed=bed,
                    ward_id=ward_id,
                    assigned_doctor_id=doctors[0].id if doctors else None,
                    assigned_nurse_id=nurses[0].id if nurses else None,
                    priority=priority,
                ))
            db.flush()

            db.add_all([
                Alert(id="A-2048", patient_id="P-1001", event_type="Vital anomaly", priority=Priority.CRITICAL, status=AlertStatus.NEW, explanation="Illustrative sustained abnormal trend in multiple simulated vital signs."),
                Alert(id="A-2047", patient_id="P-1006", event_type="Fall detected", priority=Priority.ATTENTION, status=AlertStatus.ACKNOWLEDGED, explanation="Illustrative simulated camera event; human review required."),
                Alert(id="A-2046", patient_id="P-1002", event_type="SpO2 trend", priority=Priority.ATTENTION, status=AlertStatus.ESCALATED, explanation="Illustrative sustained simulated SpO2 trend."),
            ])
            db.commit()
    finally:
        db.close()
