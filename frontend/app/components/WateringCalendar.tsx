"use client";

import { useMemo, useState } from "react";

type Kind = "planted" | "last" | "next" | "future";

type Props = {
  plantedAt: Date | null;
  lastWatered: Date | null;
  nextWatering: Date | null;
  intervalDays: number | null;
};

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const KIND_LABEL: Record<Kind, string> = {
  planted: "посадка",
  last: "последний полив",
  next: "следующий полив",
  future: "ориентировочный полив",
};
const PRIORITY: Kind[] = ["next", "last", "planted", "future"];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const keyOf = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default function WateringCalendar({ plantedAt, lastWatered, nextWatering, intervalDays }: Props) {
  const today = startOfDay(new Date());
  const initial = nextWatering ?? lastWatered ?? today;
  const [cursor, setCursor] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));

  // Какие отметки есть на каких днях
  const marks = useMemo(() => {
    const map = new Map<string, Set<Kind>>();
    const add = (d: Date | null, kind: Kind) => {
      if (!d) return;
      const k = keyOf(startOfDay(d));
      if (!map.has(k)) map.set(k, new Set());
      map.get(k)!.add(kind);
    };
    add(plantedAt, "planted");
    add(lastWatered, "last");
    add(nextWatering, "next");
    if (nextWatering && intervalDays && intervalDays > 0) {
      // Дальше полив по тому же интервалу, если поливать вовремя
      for (let i = 1; i <= 24; i++) {
        const d = addDays(startOfDay(nextWatering), intervalDays * i);
        if (d >= today) add(d, "future");
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plantedAt, lastWatered, nextWatering, intervalDays]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // неделя начинается с понедельника
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((offset + daysInMonth) / 7);
  const nextIsOverdue = nextWatering != null && startOfDay(nextWatering) < today;

  const weeks: (Date | null)[][] = [];
  for (let r = 0; r < rows; r++) {
    const week: (Date | null)[] = [];
    for (let c = 0; c < 7; c++) {
      const day = r * 7 + c - offset + 1;
      week.push(day >= 1 && day <= daysInMonth ? new Date(year, month, day) : null);
    }
    weeks.push(week);
  }

  const title = cursor.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
  const go = (delta: number) => setCursor(new Date(year, month + delta, 1));

  return (
    <div className="mp-cal">
      <div className="mp-cal-head">
        <button type="button" className="mp-cal-nav" onClick={() => go(-1)} aria-label="Предыдущий месяц">
          ‹
        </button>
        <h3 className="mp-cal-title" aria-live="polite">
          {title}
        </h3>
        <button type="button" className="mp-cal-nav" onClick={() => go(1)} aria-label="Следующий месяц">
          ›
        </button>
      </div>

      <table className="mp-cal-table">
        <thead>
          <tr>
            {WEEKDAYS.map((w) => (
              <th key={w} scope="col">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, r) => (
            <tr key={r}>
              {week.map((d, c) => {
                if (!d) return <td key={c} />;
                const kinds = marks.get(keyOf(d));
                const main = kinds ? PRIORITY.find((k) => kinds.has(k)) : undefined;
                const isToday = keyOf(d) === keyOf(today);
                const classes = ["mp-cal-day"];
                if (main) classes.push(`mp-cal-${main}`);
                if (main === "next" && nextIsOverdue) classes.push("mp-cal-overdue");
                if (isToday) classes.push("mp-cal-today");
                const label = [
                  d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }),
                  isToday ? "сегодня" : "",
                  ...(kinds ? PRIORITY.filter((k) => kinds.has(k)).map((k) => KIND_LABEL[k]) : []),
                ]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <td key={c}>
                    <span className={classes.join(" ")} aria-label={label} title={label}>
                      {d.getDate()}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mp-cal-foot">
        <button type="button" className="mp-cal-today-btn" onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}>
          К текущему месяцу
        </button>
        <ul className="mp-cal-legend" aria-label="Обозначения">
          <li><span className="mp-cal-key mp-cal-next" /> следующий полив</li>
          <li><span className="mp-cal-key mp-cal-last" /> последний полив</li>
          <li><span className="mp-cal-key mp-cal-planted" /> посадка</li>
          <li><span className="mp-cal-key mp-cal-future" /> ориентировочно</li>
        </ul>
      </div>
    </div>
  );
}
