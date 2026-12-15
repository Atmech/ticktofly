import { useState } from "react";
import { GLOBAL_AIRPORTS } from "@/data/globalAirports";
import type { Plan } from "./Destinations";
import { Plane } from "./Header";
const routes = [
  ["BOM", "DXB"],
  ["DEL", "LHR"],
  ["BLR", "SIN"],
  ["MAA", "BKK"],
  ["HYD", "DEL"],
  ["CCU", "BOM"],
];
const city = (code: string) =>
  GLOBAL_AIRPORTS.find((a) => a.code === code)?.city;
export default function FlightRoutes({ plan }: { plan: Plan }) {
  const [all, setAll] = useState(false);
  return (
    <section className="routes block-space" id="routes">
      <div className="wrap">
        <div className="section-head">
          <h2>Popular routes from India</h2>
          <button
            className="more"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? "Fewer routes −" : "All routes +"}
          </button>
        </div>
        <div className="passes">
          {routes.slice(0, all ? 6 : 3).map(([from, to]) => (
            <button className="pass" key={from} onClick={() => plan(to, from)}>
              <span className="airports">
                <span>
                  {from}
                  <small>{city(from)}</small>
                </span>
                <i>
                  <Plane />
                </i>
                <span>
                  {to}
                  <small>{city(to)}</small>
                </span>
              </span>
              <span className="stub">
                Check current fares <b aria-hidden>↗</b>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
