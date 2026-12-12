import { useRef, useState } from "react";
import type { Place, Plan } from "./Destinations";

export default function Globe({
  places,
  active,
  select,
  plan,
}: {
  places: Place[];
  active: number;
  select: (index: number) => void;
  plan: Plan;
}) {
  const place = places[active];
  const [offset, setOffset] = useState(0);
  const drag = useRef<number | null>(null);
  const rad = Math.PI / 180;
  const turn = (index: number) => {
    setOffset(0);
    select(index);
  };
  return (
    <div className="atlas">
      <div
        className="orb"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const delta = e.clientX - drag.current;
          drag.current = e.clientX;
          const width = e.currentTarget.clientWidth;
          setOffset((old) => old + (delta * 180) / width);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <svg
          viewBox="-100 -100 200 200"
          aria-hidden
          fill="none"
          stroke="white"
          strokeWidth=".35"
          opacity=".6"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              ry="99.5"
              rx={
                Math.abs(Math.sin((i * 15 + offset - place.lon) * rad)) * 99.5
              }
            />
          ))}
          {[-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map((lat) => {
            const r = Math.cos(lat * rad) * 100,
              y = Math.sin(lat * rad) * 100;
            return <path key={lat} d={`M${-r} ${y}H${r}`} />;
          })}
        </svg>
        {places.map(({ city, lat, lon }, i) => {
          const angle = (lon - place.lon + offset) * rad;
          if (Math.cos(angle) < 0) return null;
          return (
            <button
              key={city}
              aria-label={city}
              aria-pressed={i === active}
              style={{
                left: 50 + 49 * Math.cos(lat * rad) * Math.sin(angle) + "%",
                top: 50 - 49 * Math.sin(lat * rad) + "%",
              }}
              onClick={() => turn(i)}
            />
          );
        })}
      </div>
      <div>
        <small>Explore the world</small>
        <h3 key={place.code}>{place.city}</h3>
        <p>
          {place.country} · {place.code}
        </p>
        <div className="atlas-list">
          {places.map((p, i) => (
            <button
              key={p.code}
              aria-pressed={i === active}
              onClick={() => turn(i)}
            >
              {p.city}
            </button>
          ))}
        </div>
        <button className="pill" onClick={() => plan(place.code)}>
          Plan my trip <span>↗</span>
        </button>
      </div>
    </div>
  );
}
