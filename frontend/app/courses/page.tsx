
import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/app/components/SiteHeader";
import { CourseError, getCourses, type CourseSummary } from "@/app/lib/courses";

export const metadata: Metadata = {
  title: "Курсы — FloraGuide",
  description:
    "Короткие курсы по выращиванию растений, овощей, фруктов и грибов с тестами на понимание.",
};

const TOPICS = [
  { id: "plants", label: "Растения", icon: "🌿" },
  { id: "vegetables", label: "Овощи и фрукты", icon: "🍋" },
  { id: "mushrooms", label: "Грибы", icon: "🍄" },
];

type Props = {
  searchParams: Promise<{ topic?: string | string[] }>;
};

export default async function CoursesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const topicParam = Array.isArray(sp.topic) ? sp.topic[0] : sp.topic;
  const topic = TOPICS.some((t) => t.id === topicParam)
    ? topicParam
    : undefined;

  let courses: CourseSummary[] = [];
  let error = "";

  try {
    courses = await getCourses();
  } catch (e) {
    error =
      e instanceof CourseError
        ? e.message
        : "Что-то пошло не так. Попробуйте позже.";
  }

  const visible = topic
    ? courses.filter((c) => c.topic === topic)
    : courses;

  const count = (id: string) =>
    courses.filter((c) => c.topic === id).length;

  return (
    <div className="crs-page">
      <div className="crs-bg-circle crs-bg-one" />
      <div className="crs-bg-circle crs-bg-two" />
      <div className="crs-bg-circle crs-bg-three" />

      <div className="crs-bg-decoration decoration-left">❋</div>
      <div className="crs-bg-decoration decoration-right">✿</div>

      <SiteHeader />

      <main className="crs-main">

        {/* Верхний баннер */}
        <section className="crs-hero">
          <div className="crs-hero-content">
            <div className="crs-eyebrow">
              <span className="crs-eyebrow-dot" />
              FLORAGUIDE ACADEMY
            </div>

            <h1 className="crs-title">
              Учитесь понимать
              <span> мир природы</span>
            </h1>

            <p className="crs-lead">
              Короткие конспекты и тесты на понимание причин и
              следствий: не заучивание, а умение понять, что
              произошло и почему.
            </p>

            <div className="crs-hero-stats">
              <div className="crs-hero-stat">
                <span className="crs-stat-icon">📚</span>
                <div>
                  <strong>{courses.length}</strong>
                  <small>курсов</small>
                </div>
              </div>

              <div className="crs-stat-divider" />

              <div className="crs-hero-stat">
                <span className="crs-stat-icon">🌱</span>
                <div>
                  <strong>3</strong>
                  <small>направления</small>
                </div>
              </div>

              <div className="crs-stat-divider" />

              <div className="crs-hero-stat">
                <span className="crs-stat-icon">✨</span>
                <div>
                  <strong>AI</strong>
                  <small>обучение</small>
                </div>
              </div>
            </div>
          </div>

          {/* Декоративная иллюстрация */}
          <div className="crs-hero-art">
            <div className="crs-art-circle" />

            <div className="crs-art-leaf leaf-a">🌿</div>
            <div className="crs-art-leaf leaf-b">🍃</div>
            <div className="crs-art-leaf leaf-c">🌱</div>

            <div className="crs-book-card">
              <div className="crs-book-top">
                <span>LEARN & GROW</span>
                <span>✳</span>
              </div>

              <div className="crs-book-illustration">
                <svg viewBox="0 0 250 230" fill="none">
                  <path
                    d="M125 195V83"
                    stroke="#527B4B"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M125 150L75 105M125 125L175 75M125 105L110 55"
                    stroke="#527B4B"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />

                  <path
                    d="M75 105C20 85 32 35 92 50C112 70 105 95 75 105Z"
                    fill="#83A96C"
                  />
                  <path
                    d="M175 75C200 20 240 45 190 110C165 112 155 95 175 75Z"
                    fill="#527E4D"
                  />
                  <path
                    d="M110 55C70 10 45 45 100 90C125 90 130 75 110 55Z"
                    fill="#A3C18D"
                  />
                  <path
                    d="M125 155C70 120 60 165 115 180C140 175 145 165 125 155Z"
                    fill="#70975B"
                  />
                  <path
                    d="M125 140C175 100 205 145 140 175C120 170 115 155 125 140Z"
                    fill="#91B47B"
                  />

                  <path
                    d="M85 205H165L153 225H97L85 205Z"
                    fill="#B98F70"
                  />
                  <path
                    d="M125 195V205"
                    stroke="#527B4B"
                    strokeWidth="4"
                  />
                </svg>
              </div>

              <div className="crs-book-caption">
                <strong>Расти вместе с природой</strong>
                <span>Знания начинаются с интереса</span>
              </div>
            </div>

            <div className="crs-floating-note">
              <span>🌼</span>
              Учись с удовольствием
            </div>
          </div>
        </section>

        {/* Выбор категорий */}
        <section className="crs-catalog">
          <div className="crs-section-heading">
            <div>
              <span className="crs-section-eyebrow">
                ТВОЯ ОБРАЗОВАТЕЛЬНАЯ КОЛЛЕКЦИЯ
              </span>
              <h2>Изучайте новое</h2>
              <p>Выберите направление и начните обучение</p>
            </div>

            <span className="crs-section-flower">✿</span>
          </div>

          <nav className="crs-chips" aria-label="Темы курсов">
            <Link
              href="/courses"
              className="crs-chip"
              aria-current={!topic ? "true" : undefined}
            >
              <span>✦</span>
              Все курсы ({courses.length})
            </Link>

            {TOPICS.map((t) => (
              <Link
                key={t.id}
                href={`/courses?topic=${t.id}`}
                className="crs-chip"
                aria-current={topic === t.id ? "true" : undefined}
              >
                <span>{t.icon}</span>
                {t.label} ({count(t.id)})
              </Link>
            ))}
          </nav>

          {error && (
            <div className="crs-notice crs-notice-error" role="alert">
              <span className="crs-notice-icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {!error && visible.length === 0 && (
            <div className="crs-notice">
              <div className="crs-empty-icon">🌱</div>
              <h3>Здесь скоро появятся курсы!</h3>
              <p>В этой теме пока нет материалов, но мы уже готовим новые.</p>
              <Link href="/courses" className="crs-link">
                Посмотреть все курсы →
              </Link>
            </div>
          )}

          {visible.length > 0 && (
            <ul className="crs-grid">
              {visible.map((c, index) => (
                <li key={c.slug}>
                  <Link href={`/courses/${c.slug}`} className="crs-card">
                    <div className="crs-card-top">
                      <span className="crs-tag">
                        {c.topic_label}
                      </span>
                      <span className="crs-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="crs-card-decoration">
                      {c.topic === "plants"
                        ? "🌿"
                        : c.topic === "vegetables"
                          ? "🍋"
                          : c.topic === "mushrooms"
                            ? "🍄"
                            : "🌱"}
                    </div>

                    <h2 className="crs-card-title">{c.title}</h2>

                    <p className="crs-card-desc">{c.description}</p>

                    <div className="crs-meta">
                      <span>
                        <span className="crs-meta-icon">◈</span>
                        {c.level}
                      </span>
                      <span>
                        <span className="crs-meta-icon">◷</span>
                        {c.duration_minutes} мин
                      </span>
                      <span>
                        <span className="crs-meta-icon">✎</span>
                        {c.questions_count} вопросов
                      </span>
                    </div>

                    <div className="crs-card-bottom">
                      <span className="crs-card-cta">
                        Начать обучение
                      </span>
                      <span className="crs-card-arrow">↗</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Нижний декоративный баннер */}
        <section className="crs-bottom-banner">
          <div className="crs-bottom-icon">🌱</div>
          <div>
            <h3>Каждое новое знание помогает расти</h3>
            <p>
              Изучайте природу, задавайте вопросы и открывайте
              удивительный мир растений вместе с FloraGuide.
            </p>
          </div>
          <span className="crs-bottom-decoration">✿</span>
        </section>

      </main>
    </div>
  );
}
