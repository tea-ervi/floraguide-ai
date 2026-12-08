"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "./components/SiteHeader";

const QUICK_SEARCHES = ["Монстера", "Суккуленты"];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="home-page">

      {/* Фоновые декоративные элементы */}
      <div className="home-bg-circle circle-one" />
      <div className="home-bg-circle circle-two" />

      <SiteHeader />

      <main className="home-hero">
        <div className="home-hero-text">
          <div className="home-label">
            <span className="label-dot" />
            УМНЫЙ ПОМОЩНИК ДЛЯ РАСТЕНИЙ
          </div>

          <h1 className="home-title">
            Найдите
            <span> своё растение</span>
            и узнайте, как за ним ухаживать
          </h1>

          <p className="home-lead">
            Ваш персональный гид в мире растений.
            Находите информацию о цветах, определяйте
            проблемы и получайте рекомендации по уходу
            с помощью искусственного интеллекта.
          </p>

          <form
            className="home-search"
            onSubmit={handleSearch}
            role="search"
          >
            <span className="search-icon">⌕</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Название растения или симптом..."
              aria-label="Поиск растений"
              className="home-input"
            />
            <button type="submit" className="home-search-btn">
              Найти <span>→</span>
            </button>
          </form>

          <div className="home-popular">
            <span>Популярные запросы:</span>
            <ul className="home-chips">
              {QUICK_SEARCHES.map((item) => (
                <li key={item}>
                  <Link
                    href={`/search?q=${encodeURIComponent(item)}`}
                    className="home-chip"
                  >
                    {item} →
                  </Link>
                </li>
              ))}
            </ul>


            <div className="home-catalog-action">
              <Link href="/search?q=" className="home-catalog-btn">
                <span>🌿</span>
                Смотреть весь каталог растений
                <span className="catalog-arrow">→</span>
              </Link>
            </div>

          </div>

          <div className="home-benefits">
            <div className="benefit-item">
              <span className="benefit-icon">🌱</span>
              <div>
                <strong>Простой уход</strong>
                <small>Понятные рекомендации</small>
              </div>
            </div>

            <div className="benefit-item">
              <span className="benefit-icon">✨</span>
              <div>
                <strong>AI-помощник</strong>
                <small>Умный анализ растений</small>
              </div>
            </div>
          </div>
        </div>

        <div className="home-visual">
          <div className="visual-glow" />

          <div className="visual-tag tag-top">
            <span>🌿</span>
            Мир растений
          </div>

          <div className="plant-card">
            <div className="plant-card-top">
              <span>FLORAGUIDE COLLECTION</span>
              <span className="plant-card-number">01 / 04</span>
            </div>

            <div className="plant-illustration">
              <svg
                viewBox="0 0 400 430"
                className="home-art"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="leafGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#9DBF79" />
                    <stop offset="100%" stopColor="#356A43" />
                  </linearGradient>
                  <linearGradient id="potGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#D7B99A" />
                    <stop offset="100%" stopColor="#A77B5D" />
                  </linearGradient>
                </defs>

                <ellipse
                  cx="200"
                  cy="390"
                  rx="130"
                  ry="17"
                  fill="#294D32"
                  opacity="0.12"
                />

                <g stroke="#426D43" strokeWidth="5" fill="none">
                  <path d="M200 335 Q180 230 100 115" />
                  <path d="M200 335 Q225 220 300 95" />
                  <path d="M200 335 Q165 210 180 45" />
                  <path d="M200 335 Q270 245 325 205" />
                  <path d="M200 335 Q125 260 65 225" />
                </g>

                <g fill="url(#leafGradient)">
                  <path d="M100 115C28 105 28 35 110 30c48 30 45 70-10 85Z" />
                  <path d="M300 95C365 15 395 70 330 145c-35 5-53-15-30-50Z" />
                  <path d="M180 45C105-20 75 45 150 115c38 0 50-32 30-70Z" />
                  <path d="M325 205C390 160 390 235 315 255c-30-8-30-30 10-50Z" />
                  <path d="M65 225C5 170 5 260 80 275c30-10 25-30-15-50Z" />
                  <path d="M205 190C145 105 125 165 180 225c32 10 43-5 25-35Z" />
                  <path d="M220 270C280 195 315 260 240 310c-35 0-40-20-20-40Z" />
                </g>

                <g
                  stroke="#D5E5C6"
                  strokeWidth="2"
                  opacity="0.65"
                  fill="none"
                >
                  <path d="M100 115 75 50" />
                  <path d="M300 95 345 45" />
                  <path d="M180 45 155 15" />
                  <path d="M65 225 30 190" />
                  <path d="M325 205 370 185" />
                </g>

                <path
                  d="M112 315H288L265 390H135Z"
                  fill="url(#potGradient)"
                />
                <ellipse cx="200" cy="315" rx="88" ry="19" fill="#E3C9AD" />
                <ellipse cx="200" cy="315" rx="76" ry="13" fill="#79563F" />
                <path
                  d="M130 350H270"
                  stroke="#E8CCB1"
                  strokeWidth="3"
                  opacity="0.5"
                />
              </svg>
            </div>

            <div className="plant-card-bottom">
              <div>
                <span>ВАШ ЗЕЛЁНЫЙ МИР</span>
                <h3>Растения с заботой</h3>
              </div>
              <div className="plant-card-leaf">✿</div>
            </div>
          </div>

          <div className="visual-tag tag-bottom">
            <span>🌱</span>
            Расти. Изучай. Заботься.
          </div>

          <div className="visual-decoration decoration-one">✳</div>
          <div className="visual-decoration decoration-two">✿</div>
        </div>
      </main>

      <footer className="home-footer">
        <span>© 2026 FloraGuide</span>
        <span>Создано с любовью к растениям <span>♥</span></span>
      </footer>
    </div>
  );
}
