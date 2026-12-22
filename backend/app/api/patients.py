from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database import get_db
from app.models import Priority, Role, Patient, User
from app.schemas import PatientResponse


router = APIRouter(prefix="/patients", tags=["patients"])


@router.get("", response_model=list[PatientResponse])
def list_patients(
    ward_id: int | None = None,
    priority: Priority | None = None,
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
    _user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    query = db.query(Patient)
    if ward_id is not None:
        query = query.filter(Patient.ward_id == ward_id)
    if priority is not None:
        query = query.filter(Patient.priority == priority)
    if search:
        pattern = f"%{search}%"
        query = query.filter(Patient.name.ilike(pattern) | Patient.id.ilike(pattern))
    return query.order_by(Patient.priority.desc(), Patient.name).all()


@router.get("/{patient_id}", response_model=dict)
def get_patient(
    patient_id: str,
    db: Session = Depends(get_db),
    _user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    patient = db.get(Patient, patient_id)
    if patient is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Patient not found")
    ward = patient.ward
    doctor = db.get(User, patient.assigned_doctor_id) if patient.assigned_doctor_id else None
    nurse = db.get(User, patient.assigned_nurse_id) if patient.assigned_nurse_id else None
    return {
        "id": patient.id,
        "name": patient.name,
        "age": patient.age,
        "gender": patient.gender,
        "room": patient.room,
        "bed": patient.bed,
        "ward": ward.name,
        "priority": patient.priority.value,
        "is_monitoring": patient.is_monitoring,
        "assigned_doctor": doctor.name if doctor else None,
        "assigned_nurse": nurse.name if nurse else None,
    }
