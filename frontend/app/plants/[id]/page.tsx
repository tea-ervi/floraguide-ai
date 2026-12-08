import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToProfileButton from "@/app/components/AddToProfileButton";
import SiteHeader from "@/app/components/SiteHeader";
import { CatalogError, getPlant, plural, type PlantDetail } from "@/app/lib/catalog";
import { suggestedIntervalDays } from "@/app/lib/watering";

type Props = { params: Promise<{ id: string }> };

type Fact = { label: string; value: string; wide?: boolean };

const WATERING_LABELS: Record<string, string> = {
  frequent: "Частый",
  average: "Умеренный",
  minimum: "Редкий",
  none: "Почти не требуется",
};

// Значения света из Perenual (в базе они приведены к нижнему регистру, «_» заменён пробелом)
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

/** «Название (https://...)» → ссылка на лицензию; если формат другой, показывает текст как есть. */
function LicenseText({ value }: { value: string }) {
  const match = value.match(/^(.*?)\s*\((https?:\/\/[^\s)]+)\)\s*$/);
  if (!match || !match[1]) return <>{value}</>;
  return (
    <a href={match[2]} target="_blank" rel="noopener noreferrer">
      {match[1]}
    </a>
  );
}

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** 365 → «около 1 года», 180 → «около 6 мес.», 45 → «45 дней» */
function formatDuration(days: number): string {
  if (days < 60) return `${days} ${plural(days, "день", "дня", "дней")}`;
  if (days < 365) return `около ${Math.round(days / 30)} мес.`;
  const years = Math.round(days / 365);
  return `около ${years} ${plural(years, "года", "лет", "лет")}`;
}

/** «каждые 5–7 дней», «каждый день», «каждые 14 дней» */
function intervalText(min: number, max: number): string {
  if (min === 1 && max === 1) return "каждый день";
  if (min === max) return `каждые ${min} ${plural(min, "день", "дня", "дней")}`;
  return `каждые ${min}–${max} ${plural(max, "день", "дня", "дней")}`;
}

function wateringText(plant: PlantDetail): string | null {
  const label = plant.watering ? (WATERING_LABELS[plant.watering.toLowerCase()] ?? plant.watering) : null;
  const min = plant.watering_min_days;
  const max = plant.watering_max_days ?? min;
  const days = min != null && max != null ? intervalText(Math.min(min, max), Math.max(min, max)) : null;
  if (label && days) return `${label} · ${days}`;
  return label ?? days;
}

/** Поля, которых нет в базе (у многих растений из Perenual нет влажности и срока роста), просто не показываются. */
function buildFacts(plant: PlantDetail): Fact[] {
  const facts: Fact[] = [];

  const watering = wateringText(plant);
  if (watering) facts.push({ label: "Полив", value: watering });

  if (plant.sunlight && plant.sunlight.length > 0) {
    const text = plant.sunlight.map((s) => SUNLIGHT_LABELS[s.toLowerCase()] ?? s).join(", ");
    facts.push({ label: "Освещение", value: text });
  }
  if (plant.optimal_lux != null) facts.push({ label: "Освещённость", value: `≈ ${plant.optimal_lux} лк` });
  if (plant.optimal_humidity != null) facts.push({ label: "Влажность воздуха", value: `${plant.optimal_humidity} %` });
  if (plant.growth_duration_days != null)
    facts.push({ label: "Срок роста", value: formatDuration(plant.growth_duration_days) });
  if (plant.care_level)
    facts.push({ label: "Сложность ухода", value: CARE_LABELS[plant.care_level.toLowerCase()] ?? plant.care_level });
  if (plant.indoor === true) facts.push({ label: "Размещение", value: "Комнатное растение" });
  if (plant.poisonous_to_pets != null)
    facts.push({
      label: "Домашние животные",
      value: plant.poisonous_to_pets ? "Токсично для питомцев" : "Не отмечено как токсичное",
    });
  if (plant.soil_composition) facts.push({ label: "Грунт", value: plant.soil_composition, wide: true });

  return facts;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const plantId = parseId(id);
  if (!plantId) return { title: "Растение не найдено — FloraGuide" };
  try {
    const plant = await getPlant(plantId);
    if (!plant) return { title: "Растение не найдено — FloraGuide" };
    return {
      title: `${plant.name} — FloraGuide`,
      description: plant.description ?? `${plant.name}: условия содержания и уход`,
    };
  } catch {
    return { title: "FloraGuide" };
  }
}

export default async function PlantPage({ params }: Props) {
  const { id } = await params;
  const plantId = parseId(id);
  if (!plantId) notFound();

  let plant: PlantDetail | null = null;
  let error = "";
  try {
    plant = await getPlant(plantId);
  } catch (e) {
    error = e instanceof CatalogError ? e.message : "Что-то пошло не так. Попробуйте позже.";
  }

  if (!error && !plant) notFound();

  const facts = plant ? buildFacts(plant) : [];
  const suggested = suggestedIntervalDays(plant?.watering_min_days ?? null, plant?.watering_max_days ?? null);

  
  return (
    <div className="cat-page cat-plant-detail-page">
      <SiteHeader />

      <main className="cat-main cat-plant-detail-main">
        {error || !plant ? (
          <div className="cat-notice cat-notice-error" role="alert">
            {error}
          </div>
        ) : (
          <article className="plant-detail">
            <nav className="plant-detail-breadcrumbs" aria-label="Навигация">
              <Link href="/search">Каталог</Link>
              <span aria-hidden="true">/</span>
              <Link href={`/search?category=${plant.category.id}`}>
                {plant.category.name}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{plant.name}</span>
            </nav>

            <header className="plant-detail-hero">
              <div className="plant-detail-hero-content">
                <div className="plant-detail-eyebrow">
                  <span className="plant-detail-leaf" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M20 4C11 4 5 7 5 14c0 3 2 5 5 5 7 0 10-6 10-15Z"
                        fill="currentColor"
                        opacity=".2"
                      />
                      <path
                        d="M4 21c3-6 7-10 13-14M5 14c2 0 4 1 5 3"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M20 4C11 4 5 7 5 14c0 3 2 5 5 5 7 0 10-6 10-15Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span>Энциклопедия растений</span>
                </div>

                <span className="plant-detail-category">
                  {plant.category.name}
                </span>

                <h1 className="plant-detail-title">{plant.name}</h1>

                {plant.scientific_name && (
                  <p className="plant-detail-latin">
                    {plant.scientific_name}
                  </p>
                )}

                <div className="plant-detail-divider" />

                {plant.description ? (
                  <p className="plant-detail-description">
                    {plant.description}
                  </p>
                ) : (
                  <p className="plant-detail-description plant-detail-muted">
                    Описание этого растения пока не добавлено.
                  </p>
                )}
              </div>

              <div className="plant-detail-decoration" aria-hidden="true">
                <svg viewBox="0 0 260 260" fill="none">
                  <path
                    d="M130 230C130 160 125 90 130 25"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M130 170C75 165 35 130 30 75c55 0 100 30 100 95Z"
                    fill="currentColor"
                    opacity=".12"
                  />
                  <path
                    d="M130 170C185 165 225 130 230 75c-55 0-100 30-100 95Z"
                    fill="currentColor"
                    opacity=".16"
                  />
                  <path
                    d="M130 170C75 165 35 130 30 75M130 170C185 165 225 130 230 75"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M130 115C90 110 65 85 65 45c40 0 65 25 65 70Z"
                    fill="currentColor"
                    opacity=".2"
                  />
                  <path
                    d="M130 115C170 110 195 85 195 45c-40 0-65 25-65 70Z"
                    fill="currentColor"
                    opacity=".2"
                  />
                  <path
                    d="M130 115C90 110 65 85 65 45M130 115C170 110 195 85 195 45"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="plant-detail-hero-caption">
                Растите в гармонии с природой
              </span>
            </header>

            {plant.poisonous_to_pets === true && (
              <div className="plant-detail-warning" role="note">
                <span className="plant-detail-warning-icon" aria-hidden="true">
                  !
                </span>
                <div>
                  <strong>Важно: растение токсично для домашних животных</strong>
                  <p>
                    Держите его вне досягаемости питомцев и соблюдайте
                    осторожность при размещении дома.
                  </p>
                </div>
              </div>
            )}

            <section className="plant-detail-section">
              <div className="plant-detail-section-heading">
                <div>
                  <span className="plant-detail-overline">Всё для здоровья растения</span>
                  <h2>Условия содержания</h2>
                  <p>
                    Основные характеристики и рекомендации по уходу
                  </p>
                </div>
                <span className="plant-detail-section-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 21s7-4 7-11V5l-7-2-7 2v5c0 7 7 11 7 11Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m9 12 2 2 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>

              {facts.length > 0 ? (
                <dl className="plant-detail-facts">
                  {facts.map((f, index) => (
                    <div
                      key={f.label}
                      className={`plant-detail-fact${f.wide ? " plant-detail-fact-wide" : ""}`}
                    >
                      <span className="plant-detail-fact-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="plant-detail-fact-content">
                        <dt>{f.label}</dt>
                        <dd>{f.value}</dd>
                      </div>
                      <span className="plant-detail-fact-leaf" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path
                            d="M20 4C11 4 5 7 5 14c0 3 2 5 5 5 7 0 10-6 10-15Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M4 21c3-6 7-10 13-14"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="plant-detail-empty">
                  <span aria-hidden="true">🌱</span>
                  <p>Данные об уходе за этим растением пока не добавлены.</p>
                </div>
              )}
            </section>

            {plant.external_id != null && (
              <p className="plant-detail-source">
                <span aria-hidden="true">ⓘ</span>
                Данные об уходе получены из открытого API Perenual.
              </p>
            )}

            <section className="plant-detail-profile">
              <div className="plant-detail-profile-copy">
                <span className="plant-detail-overline">Ваш зелёный помощник</span>
                <h2>Добавьте растение в свой профиль</h2>
                <p>
                  Следите за уходом и не забывайте о поливе. FloraGuide поможет
                  поддерживать комфортные условия для вашего растения.
                </p>
              </div>
              <div className="plant-detail-profile-action">
                <AddToProfileButton
                  plantId={plant.id}
                  suggestedDays={suggested.days}
                  fromSpecies={suggested.fromSpecies}
                />
              </div>
              <span className="plant-detail-profile-decoration" aria-hidden="true">
                ✳
              </span>
            </section>

            <div className="plant-detail-back">
              <Link href="/search">
                <span aria-hidden="true">←</span>
                Вернуться в каталог
              </Link>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
