import { useState } from "react";
import Image from "next/image";
import Globe from "./Globe";

const places = [
  {
    code: "HND",
    city: "Tokyo",
    country: "Japan",
    photo: "1540959733332-eab4deabeeaf",
    lat: 35.7,
    lon: 139.7,
  },
  {
    code: "DPS",
    city: "Bali",
    country: "Indonesia",
    photo: "1537996194471-e657df975ab4",
    lat: -8.6,
    lon: 115.2,
  },
  {
    code: "CDG",
    city: "Paris",
    country: "France",
    photo: "1502602898657-3e91760cbb34",
    lat: 48.9,
    lon: 2.35,
  },
  {
    code: "DXB",
    city: "Dubai",
    country: "UAE",
    photo: "1512453979798-5ea266f8880c",
    lat: 25.2,
    lon: 55.3,
  },
  {
    code: "LHR",
    city: "London",
    country: "United Kingdom",
    photo: "1513635269975-59663e0ac1ad",
    lat: 51.5,
    lon: -0.12,
  },
  {
    code: "GIG",
    city: "Rio de Janeiro",
    country: "Brazil",
    photo: "1483729558449-99ef09a8c325",
    lat: -22.9,
    lon: -43.2,
  },
];
export type Place = (typeof places)[number];
export type Plan = (destination: string, origin?: string) => void;
export default function Destinations({ plan }: { plan: Plan }) {
  const [globe, setGlobe] = useState(false);
  const [active, setActive] = useState(0);
  return (
    <section className="wrap block-space" id="destinations">
      <div className="section-head">
        <h2>From India to your next getaway.</h2>
        <div className="switcher">
          {["Gallery", "Globe"].map((view, i) => (
            <button
              key={view}
              aria-pressed={globe === Boolean(i)}
              onClick={() => setGlobe(Boolean(i))}
            >
              {view}
            </button>
          ))}
        </div>
      </div>
      {globe ? (
        <Globe places={places} active={active} select={setActive} plan={plan} />
      ) : (
        <div className="places">
          {places.map(({ city, country, code, photo }, i) => (
            <button
              className="place"
              key={code}
              aria-label={"Plan a trip to " + city}
              onClick={() => {
                setActive(i);
                plan(code);
              }}
            >
              <Image
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
                unoptimized
                fill
                src={
                  "https://images.unsplash.com/photo-" +
                  photo +
                  "?auto=format&fit=crop&w=" +
                  (i === 0 ? 1400 : 880) +
                  "&q=82"
                }
                alt=""
              />
              <span>
                <small>{country}</small>
                {city}
              </span>
              <b aria-hidden>↗</b>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
