from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models import AlertStatus, Priority, Role


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    role: Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: Role
    is_active: bool


class WardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    total_beds: int


class PatientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    age: int
    gender: str
    room: str
    bed: str
    priority: Priority
    is_monitoring: bool


class VitalCreate(BaseModel):
    heart_rate: float = Field(ge=20, le=300)
    spo2: float = Field(ge=50, le=100)
    systolic: float = Field(ge=50, le=300)
    diastolic: float = Field(ge=30, le=200)
    respiratory_rate: float = Field(ge=4, le=80)
    temperature: float = Field(ge=30, le=45)


class VitalResponse(VitalCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: str
    timestamp: datetime


class AlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    patient_id: str
    event_type: str
    priority: Priority
    status: AlertStatus
    explanation: str
    assigned_to_id: int | None
    triggered_at: datetime
    acknowledged_at: datetime | None


class AlertStatusUpdate(BaseModel):
    status: AlertStatus


class PatientDetailResponse(PatientResponse):
    ward: str
    room: str
    bed: str
    assigned_doctor: str | None = None
    assigned_nurse: str | None = None


TokenResponse.model_rebuild()
