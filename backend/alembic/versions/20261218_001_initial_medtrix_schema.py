"""Create initial Medtrix schema

Revision ID: 20261218_001
Revises:
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20261218_001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("role", sa.Enum("ADMINISTRATOR", "DOCTOR", "NURSE", name="role"), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_table(
        "wards",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(length=120), nullable=False, unique=True),
        sa.Column("total_beds", sa.Integer(), nullable=False),
    )
    op.create_table(
        "patients",
        sa.Column("id", sa.String(length=20), primary_key=True),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("age", sa.Integer(), nullable=False),
        sa.Column("gender", sa.String(length=30), nullable=False),
        sa.Column("room", sa.String(length=30), nullable=False),
        sa.Column("bed", sa.String(length=20), nullable=False),
        sa.Column("ward_id", sa.Integer(), sa.ForeignKey("wards.id"), nullable=False),
        sa.Column("assigned_doctor_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("assigned_nurse_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("priority", sa.Enum("STABLE", "OBSERVATION", "ATTENTION", "CRITICAL", name="priority"), nullable=False),
        sa.Column("is_monitoring", sa.Boolean(), nullable=False),
    )
    op.create_index("ix_patients_name", "patients", ["name"])
    op.create_table(
        "vital_readings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("patient_id", sa.String(length=20), sa.ForeignKey("patients.id"), nullable=False),
        sa.Column("heart_rate", sa.Float(), nullable=False),
        sa.Column("spo2", sa.Float(), nullable=False),
        sa.Column("systolic", sa.Float(), nullable=False),
        sa.Column("diastolic", sa.Float(), nullable=False),
        sa.Column("respiratory_rate", sa.Float(), nullable=False),
        sa.Column("temperature", sa.Float(), nullable=False),
        sa.Column("timestamp", sa.DateTime(), nullable=False),
    )
    op.create_index("ix_vital_readings_patient_id", "vital_readings", ["patient_id"])
    op.create_index("ix_vital_readings_timestamp", "vital_readings", ["timestamp"])
    op.create_table(
        "alerts",
        sa.Column("id", sa.String(length=20), primary_key=True),
        sa.Column("patient_id", sa.String(length=20), sa.ForeignKey("patients.id"), nullable=False),
        sa.Column("event_type", sa.String(length=120), nullable=False),
        sa.Column("priority", sa.Enum("STABLE", "OBSERVATION", "ATTENTION", "CRITICAL", name="priority"), nullable=False),
        sa.Column("status", sa.Enum("NEW", "ACKNOWLEDGED", "ESCALATED", "RESOLVED", name="alert_status"), nullable=False),
        sa.Column("explanation", sa.String(length=500), nullable=False),
        sa.Column("assigned_to_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("triggered_at", sa.DateTime(), nullable=False),
        sa.Column("acknowledged_at", sa.DateTime(), nullable=True),
    )
    op.create_index("ix_alerts_patient_id", "alerts", ["patient_id"])
    op.create_index("ix_alerts_triggered_at", "alerts", ["triggered_at"])


def downgrade() -> None:
    op.drop_table("alerts")
    op.drop_table("vital_readings")
    op.drop_table("patients")
    op.drop_table("wards")
    op.drop_table("users")
