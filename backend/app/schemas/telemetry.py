from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class TelemetryCreate(BaseModel):
    """Входящие показания датчиков с платы ESP32."""

    plant_id: int = Field(..., ge=1, description="ID растения")
    temperature_c: float = Field(..., ge=-20.0, le=80.0, description="Температура в °C")
    soil_moisture_pct: float | None = Field(
        default=None, ge=0.0, le=100.0, description="Влажность почвы в %"
    )
    device_id: str | None = Field(
        default=None, max_length=100, description="Идентификатор микроконтроллера"
    )


class TelemetryRead(BaseModel):
    """Сохранённый замер телеметрии."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    plant_id: int
    temperature_c: float
    soil_moisture_pct: float | None = None
    device_id: str | None = None
    recorded_at: datetime