from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.crud import telemetry as telemetry_crud
from app.database import get_db
from app.schemas.telemetry import TelemetryCreate, TelemetryRead

router = APIRouter(prefix="/telemetry", tags=["Telemetry"])


@router.post("", response_model=TelemetryRead, status_code=status.HTTP_201_CREATED)
def ingest_telemetry(payload: TelemetryCreate, db: Session = Depends(get_db)):
    """Приём телеметрии от датчиков и запись в БД."""
    if not telemetry_crud.plant_exists(db, payload.plant_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Растение не найдено",
        )
    return telemetry_crud.create_reading(db, payload)


@router.get("/user-plants/{user_plant_id}", response_model=list[TelemetryRead])
def list_user_plant_telemetry(
    user_plant_id: int,
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Последние показания датчиков для растения в коллекции."""
    if not telemetry_crud.user_plant_exists(db, user_plant_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Растение пользователя не найдено",
        )
    return telemetry_crud.get_readings_by_user_plant(db, user_plant_id, limit=limit)



@router.get("/latest", response_model=list[TelemetryRead])
def list_latest_telemetry(
    plant_id: int | None = Query(None, ge=1, description="Фильтр по ID растения"),
    device_id: str | None = Query(None, max_length=100, description="Фильтр по ID устройства"),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """Выдача последних замеров телеметрии."""
    return telemetry_crud.get_latest_readings(
        db,
        plant_id=plant_id,
        device_id=device_id,
        limit=limit,
    )