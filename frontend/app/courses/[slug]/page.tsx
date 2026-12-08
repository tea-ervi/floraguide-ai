
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/app/components/SiteHeader";
import {
  CourseError,
  getCourse,
  type CourseDetail,
} from "@/app/lib/courses";
import {
  extractHeadings,
  Markdown,
} from "@/app/lib/markdown";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const course = await getCourse(slug);

    return {
      title: `${course.title} — Курсы FloraGuide`,
      description: course.description,
    };
  } catch {
    return { title: "Курс — FloraGuide" };
  }
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;

  let course: CourseDetail | null = null;
  let error = "";

  try {
    course = await getCourse(slug);
  } catch (e) {
    if (e instanceof CourseError && e.status === 404) {
      notFound();
    }

    error =
      e instanceof CourseError
        ? e.message
        : "Что-то пошло не так. Попробуйте позже.";
  }

  const headings = course ? extractHeadings(course.notes) : [];

  const topicIcon =
    course?.topic === "plants"
      ? "🌿"
      : course?.topic === "vegetables"
        ? "🍋"
        : course?.topic === "mushrooms"
          ? "🍄"
          : "🌱";

  return (
    <div className="crs-page crs-detail-page">
      <div className="crs-bg-circle crs-bg-one" />
      <div className="crs-bg-circle crs-bg-two" />
      <div className="crs-bg-decoration decoration-left">❋</div>
      <div className="crs-bg-decoration decoration-right">✿</div>

      <SiteHeader />

      <main className="crs-main crs-detail-main">
        {error || !course ? (
          <div className="crs-notice crs-notice-error" role="alert">
            <span className="crs-notice-icon">⚠️</span>
            <p>{error}</p>
            <Link href="/courses" className="crs-link">
              Вернуться к курсам →
            </Link>
          </div>
        ) : (
          <article className="crs-article">

            {/* Навигация */}
            <nav className="crs-breadcrumbs" aria-label="Навигация">
              <Link href="/">Главная</Link>
              <span>/</span>
              <Link href="/courses">Курсы</Link>
              <span>/</span>
              <span aria-current="page">{course.title}</span>
            </nav>

            {/* Обложка курса */}
            <header className="crs-head">
              <div className="crs-head-content">
                <div className="crs-detail-eyebrow">
                  <span className="crs-eyebrow-dot" />
                  FLORAGUIDE ACADEMY
                </div>

                <span className="crs-tag crs-detail-tag">
                  {topicIcon} {course.topic_label}
                </span>

                <h1 className="crs-title crs-detail-title">
                  {course.title}
                </h1>

                <p className="crs-lead crs-detail-lead">
                  {course.description}
                </p>

                <div className="crs-detail-meta">
                  <div className="crs-detail-meta-item">
                    <span>◈</span>
                    <div>
                      <small>Уровень</small>
                      <strong>{course.level}</strong>
                    </div>
                  </div>

                  <div className="crs-detail-meta-item">
                    <span>◷</span>
                    <div>
                      <small>Время обучения</small>
                      <strong>{course.duration_minutes} мин</strong>
                    </div>
                  </div>

                  <div className="crs-detail-meta-item">
                    <span>✎</span>
                    <div>
                      <small>Проверка знаний</small>
                      <strong>{course.questions_count} вопросов</strong>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/courses/${course.slug}/test`}
                  className="crs-btn crs-head-btn"
                >
                  Пройти тест <span>→</span>
                </Link>
              </div>

              <div className="crs-detail-art" aria-hidden="true">
                <div className="crs-detail-art-circle" />
                <div className="crs-detail-art-symbol">
                  {topicIcon}
                </div>
                <div className="crs-detail-art-leaf art-leaf-one">🍃</div>
                <div className="crs-detail-art-leaf art-leaf-two">🌱</div>
                <div className="crs-detail-art-leaf art-leaf-three">✿</div>

                <div className="crs-art-caption">
                  <span>LEARN SOMETHING NEW</span>
                  <strong>Расти и развивайся</strong>
                </div>
              </div>
            </header>

            {/* Основная область */}
            <div className="crs-detail-layout">

              {/* Боковое содержание */}
              {headings.length > 0 && (
                <aside className="crs-toc-sidebar">
                  <nav className="crs-toc" aria-label="Содержание">
                    <div className="crs-toc-heading">
                      <span>☰</span>
                      <h2 className="crs-toc-title">
                        Содержание
                      </h2>
                    </div>

                    <ol>
                      {headings.map((h, index) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`}>
                            <span className="crs-toc-number">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span>
                              {h.text.replace(/^\d+\.\s*/, "")}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ol>

                    <div className="crs-toc-bottom">
                      <span>🌿</span>
                      <p>Учитесь в своём темпе</p>
                    </div>
                  </nav>
                </aside>
              )}

              {/* Конспект */}
              <div className="crs-content-column">
                <div className="crs-notes">
                  <div className="crs-notes-label">
                    <span>📖</span>
                    УЧЕБНЫЙ МАТЕРИАЛ
                  </div>

                  <Markdown text={course.notes} />
                </div>
              </div>
            </div>

            {/* Призыв пройти тест */}
            <section
              className="crs-test-cta"
              aria-labelledby="crs-test-cta-title"
            >
              <div className="crs-test-decoration">✿</div>

              <div className="crs-test-content">
                <div className="crs-test-label">
                  <span>✨</span>
                  ВРЕМЯ ПРОВЕРИТЬ СЕБЯ
                </div>

                <h2 id="crs-test-cta-title">
                  Проверьте, как вы поняли материал
                </h2>

                <p>
                  В тесте {course.questions_count} вопросов. Это не
                  пересказ конспекта: в каждом описана ситуация, и
                  нужно понять, что в ней происходит и почему.
                  Если ответ неверный, вы увидите объяснение и
                  сможете попробовать ещё раз.
                </p>

                <Link
                  href={`/courses/${course.slug}/test`}
                  className="crs-btn crs-test-btn"
                >
                  Начать тест <span>→</span>
                </Link>
              </div>

              <div className="crs-test-illustration">
                <div className="crs-test-illustration-circle">
                  🌱
                </div>
                <span className="test-sparkle sparkle-one">✦</span>
                <span className="test-sparkle sparkle-two">✳</span>
              </div>
            </section>

            {/* Источники */}
            {course.sources.length > 0 && (
              <section
                className="crs-sources"
                aria-labelledby="crs-sources-title"
              >
                <div className="crs-sources-heading">
                  <span>🔎</span>
                  <div>
                    <h2 id="crs-sources-title">Источники</h2>
                    <p>
                      Материалы, на основе которых подготовлен конспект.
                    </p>
                  </div>
                </div>

                <ul>
                  {course.sources.map((s, index) => (
                    <li key={s.url}>
                      <span className="crs-source-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {s.title}
                        <span className="crs-source-arrow">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Возврат в каталог */}
            <div className="crs-back-link">
              <Link href="/courses">
                <span>←</span> Вернуться ко всем курсам
              </Link>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
