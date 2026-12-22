from datetime import datetime
from enum import Enum
from sqlalchemy import Boolean, DateTime, Enum as SqlEnum, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Role(str, Enum):
    ADMINISTRATOR = "Administrator"
    DOCTOR = "Doctor"
    NURSE = "Nurse"


class Priority(str, Enum):
    STABLE = "Stable"
    OBSERVATION = "Observation"
    ATTENTION = "Attention Required"
    CRITICAL = "Critical"


class AlertStatus(str, Enum):
    NEW = "New"
    ACKNOWLEDGED = "Acknowledged"
    ESCALATED = "Escalated"
    RESOLVED = "Resolved"


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[Role] = mapped_column(SqlEnum(Role, name="role"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Ward(Base):
    __tablename__ = "wards"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True)
    total_beds: Mapped[int] = mapped_column(Integer)
    patients: Mapped[list["Patient"]] = relationship(back_populates="ward")


class Patient(Base):
    __tablename__ = "patients"
    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), index=True)
    age: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(30))
    room: Mapped[str] = mapped_column(String(30))
    bed: Mapped[str] = mapped_column(String(20))
    ward_id: Mapped[int] = mapped_column(ForeignKey("wards.id"))
    assigned_doctor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    assigned_nurse_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    priority: Mapped[Priority] = mapped_column(SqlEnum(Priority, name="priority"), default=Priority.STABLE)
    is_monitoring: Mapped[bool] = mapped_column(Boolean, default=True)
    ward: Mapped[Ward] = relationship(back_populates="patients")
    readings: Mapped[list["VitalReading"]] = relationship(back_populates="patient")
    alerts: Mapped[list["Alert"]] = relationship(back_populates="patient")


class VitalReading(Base):
    __tablename__ = "vital_readings"
    id: Mapped[int] = mapped_column(primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), index=True)
    heart_rate: Mapped[float] = mapped_column(Float)
    spo2: Mapped[float] = mapped_column(Float)
    systolic: Mapped[float] = mapped_column(Float)
    diastolic: Mapped[float] = mapped_column(Float)
    respiratory_rate: Mapped[float] = mapped_column(Float)
    temperature: Mapped[float] = mapped_column(Float)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    patient: Mapped[Patient] = relationship(back_populates="readings")


class Alert(Base):
    __tablename__ = "alerts"
    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    patient_id: Mapped[str] = mapped_column(ForeignKey("patients.id"), index=True)
    event_type: Mapped[str] = mapped_column(String(120))
    priority: Mapped[Priority] = mapped_column(SqlEnum(Priority, name="priority"))
    status: Mapped[AlertStatus] = mapped_column(SqlEnum(AlertStatus, name="alert_status"), default=AlertStatus.NEW)
    explanation: Mapped[str] = mapped_column(String(500))
    assigned_to_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    triggered_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    acknowledged_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    patient: Mapped[Patient] = relationship(back_populates="alerts")
