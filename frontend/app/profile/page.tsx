"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "../components/SiteHeader";
import {
  AccountError,
  deleteMyPlant,
  getMyPlants,
  waterMyPlant,
  type UserPlant,
} from "../lib/accounts";
import { useAuth } from "../lib/auth-context";
import { plural } from "../lib/catalog";
import {
  daysFromToday,
  formatDate,
  formatMonthYear,
  parseDateOnly,
  parseUtcDateTime,
} from "../lib/format";

type Tone = "overdue" | "today" | "soon" | "later" | "none";

function waterStatus(plant: UserPlant): { label: string; tone: Tone } {
  const next = parseDateOnly(plant.next_watering_date);
  if (!next) return { label: "Дата не определена", tone: "none" };

  const d = daysFromToday(next);
  if (d < 0) {
    return { label: `Просрочено на ${-d} ${plural(-d, "день", "дня", "дней")}`, tone: "overdue" };
  }
  if (d === 0) return { label: "Полить сегодня", tone: "today" };
  if (d === 1) return { label: "Полить завтра", tone: "soon" };
  return { label: `Через ${d} ${plural(d, "день", "дня", "дней")}`, tone: d <= 2 ? "soon" : "later" };
}

function sortByWatering(list: UserPlant[]): UserPlant[] {
  return [...list].sort((a, b) => {
    if (!a.next_watering_date) return b.next_watering_date ? 1 : 0;
    if (!b.next_watering_date) return -1;
    return a.next_watering_date.localeCompare(b.next_watering_date);
  });
}

export default function ProfilePage() {
  const router = useRouter();
  const { status, user, errorMessage } = useAuth();

  const [plants, setPlants] = useState<UserPlant[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // Не вошёл: отправляем на страницу входа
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
    let cancelled = false;
    getMyPlants()
      .then((data) => {
        if (!cancelled) setPlants(sortByWatering(data));
      })
      .catch((err) => {
        if (!cancelled) handleError(err);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function handleWater(id: number) {
    setBusyId(id);
    setError("");
    try {
      const updated = await waterMyPlant(id);
      setPlants((prev) => (prev ? sortByWatering(prev.map((p) => (p.id === id ? updated : p))) : prev));
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(plant: UserPlant) {
    if (!window.confirm(`Удалить «${plant.display_name}» из ваших растений?`)) return;
    setBusyId(plant.id);
    setError("");
    try {
      await deleteMyPlant(plant.id);
      setPlants((prev) => (prev ? prev.filter((p) => p.id !== plant.id) : prev));
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  }

  const stats = useMemo(() => {
    const list = plants ?? [];
    let needWater = 0;
    let nearest: Date | null = null;
    for (const p of list) {
      const next = parseDateOnly(p.next_watering_date);
      if (!next) continue;
      if (daysFromToday(next) <= 0) needWater += 1;
      if (!nearest || next < nearest) nearest = next;
    }
    return { total: list.length, needWater, nearest };
  }, [plants]);

  
return (
  <div className="pf-page">
    <SiteHeader />

    <main className="pf-main">
      {(status === "loading" || status === "guest") && (
        <div className="pf-loading">
          <span className="pf-loading-icon" aria-hidden="true">✳</span>
          <p className="pf-muted">Загружаем ваш зелёный уголок…</p>
        </div>
      )}

      {status === "error" && (
        <div className="pf-notice pf-notice-error" role="alert">
          {errorMessage}
        </div>
      )}

      {status === "authed" && user && (
        <>
          <section className="pf-hero" aria-labelledby="pf-heading">
            <div className="pf-hero-content">
              <div className="pf-eyebrow">
                <span className="pf-eyebrow-icon" aria-hidden="true">✳</span>
                Личное пространство FloraGuide
              </div>

              <div className="pf-user-row">
                <div className="pf-avatar" aria-hidden="true">
                  {user.email.charAt(0).toUpperCase()}
                </div>

                <div className="pf-card-info">
                  <span className="pf-welcome">Ваш зелёный мир</span>
                  <h1 id="pf-heading" className="pf-title">
                    Мой профиль
                  </h1>
                  <p className="pf-email">{user.email}</p>
                  <p className="pf-since">
                    С нами с {formatMonthYear(parseUtcDateTime(user.created_at))}
                  </p>
                </div>
              </div>
            </div>

            <div className="pf-hero-decoration" aria-hidden="true">
              <svg viewBox="0 0 260 260" fill="none">
                <path
                  d="M130 235C130 160 125 90 130 25"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M130 170C75 165 35 130 30 75c55 0 100 30 100 95Z"
                  fill="currentColor"
                  opacity=".15"
                />
                <path
                  d="M130 170C185 165 225 130 230 75c-55 0-100 30-100 95Z"
                  fill="currentColor"
                  opacity=".2"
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

            <div className="pf-stats">
              <div className="pf-stat">
                <span className="pf-stat-icon" aria-hidden="true">🌱</span>
                <div>
                  <dt>Растений</dt>
                  <dd>{stats.total}</dd>
                </div>
              </div>

              <div className="pf-stat pf-stat-attention">
                <span className="pf-stat-icon" aria-hidden="true">💧</span>
                <div>
                  <dt>Нужно полить</dt>
                  <dd>{stats.needWater}</dd>
                </div>
              </div>

              <div className="pf-stat pf-stat-date">
                <span className="pf-stat-icon" aria-hidden="true">☀</span>
                <div>
                  <dt>Ближайший полив</dt>
                  <dd>{formatDate(stats.nearest, false)}</dd>
                </div>
              </div>
            </div>
          </section>

          <section className="pf-plants-section">
            <div className="pf-section-head">
              <div>
                <span className="pf-section-overline">Ваш домашний сад</span>
                <h2 className="pf-section-title">Мои растения</h2>
                <p className="pf-section-description">
                  Заботьтесь о своих растениях, а мы поможем не забыть о поливе.
                </p>
              </div>

              <Link href="/search" className="pf-link-btn">
                <span aria-hidden="true">＋</span>
                Найти растение
              </Link>
            </div>

            {error && (
              <div className="pf-notice pf-notice-error" role="alert">
                {error}
              </div>
            )}

            {plants === null && !error && (
              <div className="pf-empty-loading">
                <span aria-hidden="true">🌿</span>
                Загружаем ваши растения…
              </div>
            )}

            {plants !== null && plants.length === 0 && (
              <div className="pf-empty">
                <div className="pf-empty-illustration" aria-hidden="true">
                  <svg viewBox="0 0 120 120" fill="none">
                    <path
                      d="M60 94V48"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M60 65C40 65 27 52 27 32c20 0 33 13 33 33Z"
                      fill="currentColor"
                      opacity=".2"
                    />
                    <path
                      d="M60 65C80 65 93 52 93 32c-20 0-33 13-33 33Z"
                      fill="currentColor"
                      opacity=".3"
                    />
                    <path
                      d="M60 65C40 65 27 52 27 32M60 65C80 65 93 52 93 32"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M38 94h44l-5 16H43l-5-16Z"
                      fill="currentColor"
                      opacity=".2"
                    />
                    <path
                      d="M35 91h50M38 94h44l-5 16H43l-5-16Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <h3>Ваш сад ждёт первого растения</h3>
                <p>
                  Пока здесь пусто. Найдите растение в каталоге и добавьте его
                  в свой профиль, чтобы следить за уходом и поливом.
                </p>
                <Link href="/search" className="pf-empty-btn">
                  Открыть каталог
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}

            {plants !== null && plants.length > 0 && (
              <ul className="pf-grid">
                {plants.map((plant) => {
                  const ws = waterStatus(plant);
                  const busy = busyId === plant.id;

                  return (
                    <li key={plant.id} className="pf-plant">
                      <div className="pf-plant-top">
                        <span className="pf-tag">
                          {plant.species.category.name}
                        </span>
                        <span className={`pf-badge pf-badge-${ws.tone}`}>
                          <span className="pf-badge-dot" aria-hidden="true" />
                          {ws.label}
                        </span>
                      </div>

                      <div className="pf-plant-heading">
                        <span className="pf-plant-leaf" aria-hidden="true">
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

                        <div>
                          <h3 className="pf-plant-name">
                            <Link href={`/plants/${plant.species.id}`}>
                              {plant.display_name}
                            </Link>
                          </h3>

                          {plant.custom_name && (
                            <p className="pf-plant-species">
                              {plant.species.name}
                            </p>
                          )}
                        </div>
                      </div>

                      <dl className="pf-meta">
                        <div>
                          <dt>Посажено</dt>
                          <dd>{formatDate(parseDateOnly(plant.planted_at))}</dd>
                        </div>

                        <div>
                          <dt>Последний полив</dt>
                          <dd>
                            {plant.last_watered_at
                              ? formatDate(parseUtcDateTime(plant.last_watered_at))
                              : "ещё не поливали"}
                          </dd>
                        </div>

                        <div>
                          <dt>Следующий полив</dt>
                          <dd>
                            {formatDate(parseDateOnly(plant.next_watering_date))}
                          </dd>
                        </div>

                        <div>
                          <dt>Интервал</dt>
                          <dd>
                            {plant.watering_interval_days
                              ? `каждые ${plant.watering_interval_days} дн.`
                              : "—"}
                          </dd>
                        </div>
                      </dl>

                      <div className="pf-actions">
                        <button
                          type="button"
                          className="pf-btn"
                          onClick={() => handleWater(plant.id)}
                          disabled={busy}
                        >
                          <span aria-hidden="true">💧</span>
                          {busy ? "Подождите…" : "Полито"}
                        </button>

                        <Link
                          href={`/profile/${plant.id}`}
                          className="pf-btn-ghost pf-details-btn"
                        >
                          Подробнее
                          <span aria-hidden="true">→</span>
                        </Link>

                        <button
                          type="button"
                          className="pf-delete-btn"
                          onClick={() => handleDelete(plant)}
                          disabled={busy}
                        >
                          Удалить
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  </div>
);

}