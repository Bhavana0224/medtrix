from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database import get_db
from app.models import Patient, Role, VitalReading
from app.schemas import VitalCreate, VitalResponse


router = APIRouter(prefix="/patients", tags=["vitals"])


@router.post("/{patient_id}/vitals", response_model=VitalResponse, status_code=status.HTTP_201_CREATED)
def create_vital(
    patient_id: str,
    payload: VitalCreate,
    db: Session = Depends(get_db),
    _user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    patient = db.get(Patient, patient_id)
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    reading = VitalReading(patient_id=patient_id, **payload.model_dump())
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return reading


@router.get("/{patient_id}/vitals", response_model=list[VitalResponse])
def list_vitals(
    patient_id: str,
    db: Session = Depends(get_db),
    _user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    return db.query(VitalReading).filter(VitalReading.patient_id == patient_id).order_by(VitalReading.timestamp.desc()).limit(100).all()
