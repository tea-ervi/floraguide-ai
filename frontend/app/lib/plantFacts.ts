// Описание условий ухода за видом растения: подписи и сборка списка «факт: значение».
import { plural, type PlantDetail } from "../lib/catalog";

export type Fact = { label: string; value: string; wide?: boolean };

const WATERING_LABELS: Record<string, string> = {
  frequent: "Частый",
  average: "Умеренный",
  minimum: "Редкий",
  none: "Почти не требуется",
};

const SUNLIGHT_LABELS: Record<string, string> = {
  "full sun": "прямое солнце",
  "part sun": "солнце и полутень",
  "part shade": "полутень",
  "part sun/part shade": "солнце и полутень",
  "sun-part shade": "солнце и полутень",
  "filtered shade": "рассеянный свет",
  "full shade": "тень",
  "deep shade": "глубокая тень",
};

const CARE_LABELS: Record<string, string> = {
  low: "Низкая сложность",
  medium: "Средняя сложность",
  moderate: "Средняя сложность",
  high: "Высокая сложность",
};

/** 365 → «около 1 года», 180 → «около 6 мес.», 45 → «45 дней» */
export function formatDuration(days: number): string {
  if (days < 60) return `${days} ${plural(days, "день", "дня", "дней")}`;
  if (days < 365) return `около ${Math.round(days / 30)} мес.`;
  const years = Math.round(days / 365);
  return `около ${years} ${plural(years, "года", "лет", "лет")}`;
}

/** «каждые 5–7 дней», «каждый день», «каждые 14 дней» */
export function intervalText(min: number, max: number): string {
  if (min === 1 && max === 1) return "каждый день";
  if (min === max) return `каждые ${min} ${plural(min, "день", "дня", "дней")}`;
  return `каждые ${min}–${max} ${plural(max, "день", "дня", "дней")}`;
}

/** Рекомендуемый для вида диапазон полива: «5–7 дней» или null, если данных нет. */
export function recommendedText(plant: PlantDetail): string | null {
  const min = plant.watering_min_days;
  const max = plant.watering_max_days ?? min;
  if (min == null || max == null) return null;
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo === hi ? `${lo} ${plural(lo, "день", "дня", "дней")}` : `${lo}–${hi} ${plural(hi, "день", "дня", "дней")}`;
}

export function wateringText(plant: PlantDetail): string | null {
  const label = plant.watering ? (WATERING_LABELS[plant.watering.toLowerCase()] ?? plant.watering) : null;
  const min = plant.watering_min_days;
  const max = plant.watering_max_days ?? min;
  const days = min != null && max != null ? intervalText(Math.min(min, max), Math.max(min, max)) : null;
  if (label && days) return `${label} · ${days}`;
  return label ?? days;
}

/** Поля, которых нет в базе, просто не показываются. */
export function buildFacts(plant: PlantDetail): Fact[] {
  const facts: Fact[] = [];
  const watering = wateringText(plant);
  if (watering) facts.push({ label: "Полив", value: watering });
  if (plant.sunlight && plant.sunlight.length > 0) {
    facts.push({ label: "Освещение", value: plant.sunlight.map((s) => SUNLIGHT_LABELS[s.toLowerCase()] ?? s).join(", ") });
  }
  if (plant.optimal_lux != null) facts.push({ label: "Освещённость", value: `≈ ${plant.optimal_lux} лк` });
  if (plant.optimal_humidity != null) facts.push({ label: "Влажность воздуха", value: `${plant.optimal_humidity} %` });
  if (plant.growth_duration_days != null) facts.push({ label: "Срок роста", value: formatDuration(plant.growth_duration_days) });
  if (plant.care_level) facts.push({ label: "Сложность ухода", value: CARE_LABELS[plant.care_level.toLowerCase()] ?? plant.care_level });
  if (plant.indoor === true) facts.push({ label: "Размещение", value: "Комнатное растение" });
  if (plant.poisonous_to_pets != null) {
    facts.push({ label: "Домашние животные", value: plant.poisonous_to_pets ? "Токсично для питомцев" : "Не отмечено как токсичное" });
  }
  if (plant.soil_composition) facts.push({ label: "Грунт", value: plant.soil_composition, wide: true });
  return facts;
}
