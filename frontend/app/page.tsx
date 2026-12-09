
import Link from "next/link";
import { redirect } from "next/navigation";
import PlantCard from "./components/PlantCard";
import SiteHeader from "./components/SiteHeader";
import {
  CatalogError,
  getCategories,
  plural,
  searchPlants,
  type Category,
  type PlantListResponse,
} from "./lib/catalog";

export const metadata = {
  title: "FloraGuide — каталог растений",
};

const PAGE_SIZE = 12;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function buildHref(
  q: string,
  category: number | undefined,
  page: number
): string {
  const sp = new URLSearchParams();

  if (q) sp.set("q", q);
  if (category) sp.set("category", String(category));
  if (page > 1) sp.set("page", String(page));

  const qs = sp.toString();
  return qs ? `/?${qs}` : "/";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;

  const q = first(sp.q).trim().slice(0, 100);
  const categoryRaw = Number.parseInt(first(sp.category), 10);

  const category =
    Number.isInteger(categoryRaw) && categoryRaw > 0
      ? categoryRaw
      : undefined;

  const page = Math.max(
    1,
    Number.parseInt(first(sp.page), 10) || 1
  );

  let categories: Category[] = [];
  let data: PlantListResponse | null = null;
  let error = "";

  try {
    [categories, data] = await Promise.all([
      getCategories(),
      searchPlants({
        q: q || undefined,
        categoryId: category,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      }),
    ]);
  } catch (e) {
    error =
      e instanceof CatalogError
        ? e.message
        : "Что-то пошло не так. Попробуйте позже.";
  }

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / PAGE_SIZE))
    : 1;

  if (data && data.total > 0 && page > totalPages) {
    redirect(buildHref(q, category, totalPages));
  }

  return (
    <div className="cat-page cat-botanical-page">
      <SiteHeader />

      <main className="cat-main cat-botanical-main">

        {/* Заголовок каталога */}
        <section className="cat-hero">
          <div className="cat-hero-content">
            <span className="cat-eyebrow">
              <span className="cat-eyebrow-dot" />
              FloraGuide · Мир растений
            </span>

            <h1 className="cat-title">
              Откройте для себя <span>мир растений</span>
            </h1>

            <p className="cat-description">
              Исследуйте разнообразие растительного мира,
              находите интересные виды и узнавайте больше
              о природе и правильном уходе за растениями.
            </p>
          </div>

          <div className="cat-hero-decoration" aria-hidden="true">
            <span className="cat-leaf cat-leaf-one">✿</span>
            <span className="cat-leaf cat-leaf-two">❧</span>
            <span className="cat-leaf cat-leaf-three">❋</span>
            <span className="cat-hero-plant">🌿</span>
          </div>
        </section>

        {/* Поиск */}
        <section className="cat-search-panel" aria-label="Поиск растений">
          <div className="cat-search-heading">
            <span className="cat-search-icon" aria-hidden="true">
              ⌕
            </span>
            <div>
              <h2>Найти растение</h2>
              <p>Введите название или описание растения</p>
            </div>
          </div>

          <form action="/" role="search" className="cat-search">
            <div className="cat-input-wrap">
              <span className="cat-input-icon" aria-hidden="true">
                ⌕
              </span>

              <input
                type="search"
                name="q"
                defaultValue={q}
                maxLength={100}
                placeholder="Например, монстера или ромашка..."
                aria-label="Поиск растений"
                className="cat-search-input"
              />
            </div>

            {category && (
              <input
                type="hidden"
                name="category"
                value={category}
              />
            )}

            <button type="submit" className="cat-search-btn">
              Найти растение
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>

        {/* Категории */}
        {categories.length > 0 && (
          <nav className="cat-categories" aria-label="Категории">
            <div className="cat-section-heading">
              <div>
                <span className="cat-section-kicker">
                  Исследуйте коллекцию
                </span>
                <h2>Категории растений</h2>
              </div>

              <span className="cat-category-flower" aria-hidden="true">
                ✿
              </span>
            </div>

            <div className="cat-chips">
              <Link
                href={buildHref(q, undefined, 1)}
                className="cat-chip"
                aria-current={!category ? "true" : undefined}
              >
                <span aria-hidden="true">🌱</span>
                Все растения
              </Link>

              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildHref(q, c.id, 1)}
                  className="cat-chip"
                  aria-current={category === c.id ? "true" : undefined}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </nav>
        )}

        {/* Ошибка загрузки */}
        {error && (
          <div className="cat-notice cat-notice-error" role="alert">
            <span className="cat-notice-icon" aria-hidden="true">
              !
            </span>
            <div>
              <strong>Не удалось загрузить каталог</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Ничего не найдено */}
        {data && data.total === 0 && (
          <div className="cat-empty">
            <div className="cat-empty-icon" aria-hidden="true">
              🌱
            </div>
            <h2>Пока ничего не найдено</h2>
            <p>
              Попробуйте изменить запрос или выбрать другую категорию.
            </p>

            {(q || category) && (
              <Link href="/" className="cat-search-btn cat-reset-btn">
                Сбросить поиск и фильтры
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        )}

        {/* Карточки каталога */}
        {data && data.total > 0 && (
          <section className="cat-results">
            <div className="cat-results-heading">
              <div>
                <span className="cat-section-kicker">
                  Коллекция FloraGuide
                </span>
                <h2>Растения для изучения</h2>
              </div>

              <p className="cat-count">
                Найдено: <strong>{data.total}</strong>{" "}
                {plural(data.total, "растение", "растения", "растений")}
              </p>
            </div>

            <ul className="cat-grid">
              {data.items.map((plant) => (
                <PlantCard key={plant.id} plant={plant} />
              ))}
            </ul>

            {/* Пагинация */}
            {totalPages > 1 && (
              <nav className="cat-pagination" aria-label="Страницы">
                {page > 1 ? (
                  <Link
                    href={buildHref(q, category, page - 1)}
                    rel="prev"
                    className="cat-page-btn"
                  >
                    <span aria-hidden="true">←</span> Назад
                  </Link>
                ) : (
                  <span
                    className="cat-page-btn cat-page-btn-disabled"
                    aria-disabled="true"
                  >
                    <span aria-hidden="true">←</span> Назад
                  </span>
                )}

                <span className="cat-page-info">
                  <span>{page}</span> из {totalPages}
                </span>

                {page < totalPages ? (
                  <Link
                    href={buildHref(q, category, page + 1)}
                    rel="next"
                    className="cat-page-btn"
                  >
                    Вперёд <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <span
                    className="cat-page-btn cat-page-btn-disabled"
                    aria-disabled="true"
                  >
                    Вперёд <span aria-hidden="true">→</span>
                  </span>
                )}
              </nav>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
