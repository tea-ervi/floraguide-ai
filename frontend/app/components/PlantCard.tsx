
import Link from "next/link";
import type { PlantListItem } from "../lib/catalog";

export default function PlantCard({ plant }: { plant: PlantListItem }) {
  return (
    <li className="cat-plant-item">
      <Link href={`/plants/${plant.id}`} className="cat-card">
        <span className="cat-card-top">
          <span className="cat-card-icon" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path
                d="M7 33C7 16.5 17 6 34 6C34 23 23.5 33 7 33Z"
                fill="currentColor"
                opacity=".2"
              />
              <path
                d="M7 33C7 16.5 17 6 34 6C34 23 23.5 33 7 33Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M7 33 26 13"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <span className="cat-card-arrow" aria-hidden="true">↗</span>
        </span>

        <span className="cat-tag">
          <span className="cat-tag-dot" />
          {plant.category.name}
        </span>

        <h2 className="cat-card-title">{plant.name}</h2>

        {plant.scientific_name && (
          <p className="cat-card-latin">{plant.scientific_name}</p>
        )}

        {plant.description && (
          <p className="cat-card-desc">{plant.description}</p>
        )}

        <span className="cat-card-footer">
          <span>Подробнее о растении</span>
          <span className="cat-card-footer-arrow" aria-hidden="true">→</span>
        </span>
      </Link>
    </li>
  );
}
