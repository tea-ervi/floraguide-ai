"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import SiteHeader from "@/app/components/SiteHeader";
import WateringCalendar from "@/app/components/WateringCalendar";
import { AccountError, deleteMyPlant, getMyPlants, waterMyPlant, type UserPlant } from "@/app/lib/accounts";
import { useAuth } from "@/app/lib/auth-context";
import { getPlant, plural, type PlantDetail } from "@/app/lib/catalog";
import { daysFromToday, formatDate, parseDateOnly, parseUtcDateTime } from "@/app/lib/format";
import { buildFacts, recommendedText } from "@/app/lib/plantFacts";

type Tone = "overdue" | "today" | "soon" | "later" | "none";

const dayWord = (n: number) => plural(n, "день", "дня", "дней");

/** «сегодня», «3 дня назад», «через 5 дней» */
function relative(date: Date | null): string {
  if (!date) return "";
  const d = daysFromToday(date);
  if (d === 0) return "сегодня";
  return d < 0 ? `${-d} ${dayWord(-d)} назад` : `через ${d} ${dayWord(d)}`;
}

function waterStatus(plant: UserPlant): { label: string; tone: Tone } {
  const next = parseDateOnly(plant.next_watering_date);
  if (!next) return { label: "Дата не определена", tone: "none" };
  const d = daysFromToday(next);
  if (d < 0) return { label: `Просрочено на ${-d} ${dayWord(-d)}`, tone: "overdue" };
  if (d === 0) return { label: "Полить сегодня", tone: "today" };
  if (d === 1) return { label: "Полить завтра", tone: "soon" };
  return { label: `Через ${d} ${dayWord(d)}`, tone: d <= 2 ? "soon" : "later" };
}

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

export default function MyPlantPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const plantId = Number(params?.id);
  const { status, errorMessage } = useAuth();

  const [plant, setPlant] = useState<UserPlant | null>(null);
  const [species, setSpecies] = useState<PlantDetail | null>(null);
  const [speciesFailed, setSpeciesFailed] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "guest") router.replace("/login");
  }, [status, router]);

  function handleError(err: unknown) {
    if (err instanceof AccountError && err.status === 401) {
      router.replace("/login");
      return;
    }
    setError(err instanceof Error ? err.message : "Что-то пошло не так. Попробуйте ещё раз.");
  }

  useEffect(() => {
    if (status !== "authed") return;
    if (!Number.isInteger(plantId) || plantId < 1) {
      setNotFound(true);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const mine = (await getMyPlants()).find((p) => p.id === plantId);
        if (cancelled) return;
        if (!mine) {
          setNotFound(true);
          return;
        }
        setPlant(mine);
        // Сведения о виде берём из каталога: в записи профиля их нет
        try {
          const detail = await getPlant(mine.species.id);
          if (!cancelled) detail ? setSpecies(detail) : setSpeciesFailed(true);
        } catch {
          if (!cancelled) setSpeciesFailed(true);
        }
      } catch (err) {
        if (!cancelled) handleError(err);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, plantId]);

  async function water() {
    if (!plant) return;
    setBusy(true);
    setError("");
    try {
      setPlant(await waterMyPlant(plant.id));
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!plant || !window.confirm(`Удалить «${plant.display_name}» из ваших растений?`)) return;
    setBusy(true);
    setError("");
    try {
      await deleteMyPlant(plant.id);
      router.push("/profile");
    } catch (err) {
      handleError(err);
      setBusy(false);
    }
  }

  const planted = plant ? parseDateOnly(plant.planted_at) : null;
  const lastUtc = plant ? parseUtcDateTime(plant.last_watered_at) : null;
  const lastWatered = lastUtc ? new Date(lastUtc.getFullYear(), lastUtc.getMonth(), lastUtc.getDate()) : null;
  const next = plant ? parseDateOnly(plant.next_watering_date) : null;
  const ws = plant ? waterStatus(plant) : null;
  const recommended = species ? recommendedText(species) : null;
  const facts = species ? buildFacts(species) : [];

  return (
    <div className="pf-page">
      <SiteHeader />

      <main className="mp-main">
        <Link href="/profile" className="mp-back">
          ← Мои растения
        </Link>

        {(status === "loading" || status === "guest") && <p className="pf-muted">Загрузка…</p>}

        {status === "error" && (
          <div className="pf-notice pf-notice-error" role="alert">
            {errorMessage}
          </div>
        )}

        {notFound && (
          <div className="pf-notice">
            <p>Растение не найдено в вашем профиле.</p>
            <Link href="/profile" className="pf-link">
              Вернуться к моим растениям
            </Link>
          </div>
        )}

        {error && (
          <div className="pf-notice pf-notice-error" role="alert">
            {error}
          </div>
        )}

        {status === "authed" && !notFound && !plant && !error && <p className="pf-muted">Загружаем растение…</p>}

        {plant && ws && (
          <>
            <header className="mp-head">
              <div>
                <span className="pf-tag">{plant.species.category.name}</span>
                <h1 className="mp-title">{plant.display_name}</h1>
                <p className="mp-sub">
                  {plant.species.name}
                  {plant.species.scientific_name ? ` · ${plant.species.scientific_name}` : ""}
                </p>
              </div>
              <span className={`pf-badge pf-badge-${ws.tone} mp-status`}>{ws.label}</span>
            </header>

            <div className="mp-actions">
              <button type="button" className="pf-btn" onClick={water} disabled={busy}>
                {busy ? "Подождите…" : "Полито"}
              </button>
              <Link href={`/chat/${plant.id}`} className="pf-chat-link">
                Спросить в чате
              </Link>
              <button type="button" className="pf-btn-ghost" onClick={remove} disabled={busy}>
                Удалить
              </button>
            </div>

            <div className="mp-grid">
              <section className="mp-card" aria-labelledby="mp-mine">
                <h2 id="mp-mine" className="mp-h2">
                  Моё растение
                </h2>
                <dl className="mp-facts">
                  <div className="mp-fact">
                    <dt>Посажено</dt>
                    <dd>
                      {formatDate(planted)}
                      {planted && <span className="mp-rel"> ({relative(planted)})</span>}
                    </dd>
                  </div>
                  <div className="mp-fact">
                    <dt>Последний полив</dt>
                    <dd>
                      {lastWatered ? formatDate(lastWatered) : "ещё не поливали"}
                      {lastWatered && <span className="mp-rel"> ({relative(lastWatered)})</span>}
                    </dd>
                  </div>
                  <div className="mp-fact">
                    <dt>Следующий полив</dt>
                    <dd>
                      {formatDate(next)}
                      {next && <span className="mp-rel"> ({relative(next)})</span>}
                    </dd>
                  </div>
                  <div className="mp-fact">
                    <dt>Мой интервал</dt>
                    <dd>{plant.watering_interval_days ? `каждые ${plant.watering_interval_days} ${dayWord(plant.watering_interval_days)}` : "—"}</dd>
                  </div>
                  {recommended && (
                    <div className="mp-fact mp-fact-wide">
                      <dt>Рекомендация для вида</dt>
                      <dd>поливать раз в {recommended}</dd>
                    </div>
                  )}
                </dl>

                <h2 className="mp-h2">Календарь полива</h2>
                <WateringCalendar
                  plantedAt={planted}
                  lastWatered={lastWatered}
                  nextWatering={next}
                  intervalDays={plant.watering_interval_days}
                />
              </section>

              <section className="mp-card" aria-labelledby="mp-species">
                <h2 id="mp-species" className="mp-h2">
                  О виде: {plant.species.name}
                </h2>

                {!species && !speciesFailed && <p className="pf-muted">Загружаем сведения о виде…</p>}
                {speciesFailed && <p className="pf-muted">Сведения о виде не удалось загрузить.</p>}

                {species && (
                  <>
                    {species.image_url && (
                      <figure className="mp-photo">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={species.image_url} alt={species.name} referrerPolicy="no-referrer" />
                        {species.image_license && (
                          <figcaption>
                            Фото: Perenual, <LicenseText value={species.image_license} />
                          </figcaption>
                        )}
                      </figure>
                    )}

                    {species.description ? (
                      <p className="mp-desc">{species.description}</p>
                    ) : (
                      <p className="pf-muted">Описание этого растения пока не добавлено.</p>
                    )}

                    {species.poisonous_to_pets === true && (
                      <div className="mp-warning" role="note">
                        <strong>Осторожно:</strong> растение токсично для домашних животных. Держите его вне их досягаемости.
                      </div>
                    )}

                    {facts.length > 0 ? (
                      <dl className="mp-facts">
                        {facts.map((f) => (
                          <div key={f.label} className={f.wide ? "mp-fact mp-fact-wide" : "mp-fact"}>
                            <dt>{f.label}</dt>
                            <dd>{f.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="pf-muted">Данные об уходе за этим растением пока не добавлены.</p>
                    )}

                    <Link href={`/plants/${species.id}`} className="pf-link">
                      Открыть в каталоге
                    </Link>
                  </>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
