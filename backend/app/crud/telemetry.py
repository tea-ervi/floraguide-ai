from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.sensor_reading import SensorReading
from app.models.user import UserPlant
from app.schemas.telemetry import TelemetryCreate


def plant_exists(db: Session, plant_id: int) -> bool:
    stmt = select(UserPlant.id).where(UserPlant.id == plant_id)
    return db.execute(stmt).scalar_one_or_none() is not None


def create_reading(db: Session, payload: TelemetryCreate) -> SensorReading:
    reading = SensorReading(
        plant_id=payload.plant_id,
        temperature_c=payload.temperature_c,
        soil_moisture_pct=payload.soil_moisture_pct,
        device_id=payload.device_id,
    )
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return reading


def get_latest_readings(
    db: Session,
    plant_id: int | None = None,
    device_id: str | None = None,
    limit: int = 50,
) -> list[SensorReading]:
    stmt = select(SensorReading)

    if plant_id is not None:
        stmt = stmt.where(SensorReading.plant_id == plant_id)
    if device_id:
        stmt = stmt.where(SensorReading.device_id == device_id)

    stmt = stmt.order_by(SensorReading.recorded_at.desc(), SensorReading.id.desc()).limit(limit)
    return list(db.execute(stmt).scalars().all())


def get_readings_by_plant(
    db: Session,
    plant_id: int,
    limit: int = 20,
) -> list[SensorReading]:
    stmt = (
        select(SensorReading)
        .where(SensorReading.plant_id == plant_id)
        .order_by(SensorReading.recorded_at.desc(), SensorReading.id.desc())
        .limit(limit)
    )
    return list(db.execute(stmt).scalars().all())