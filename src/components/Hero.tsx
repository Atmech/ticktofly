"use client";

import {
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  type Ref,
  type FormEvent,
} from "react";
import Image from "next/image";
import { GLOBAL_AIRPORTS, type GlobalAirport } from "@/data/globalAirports";
import Header, { Plane } from "./Header";
import AirportAutocomplete from "./AirportAutocomplete";
import DateRangePicker from "./DateRangePicker";
import TravelersDropdown from "./TravelersDropdown";
import "./sky.css";

const icons = {
  bed: "M2 19V5m0 10h20v4m-20-8h20v4M5 11V7h5v4m3 0V7h6v4",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  dates: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4",
  people: "M16.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM3 21q0-7 9-7t9 7",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  down: "m6 9 6 6 6-6",
  arrow: "M5 19 19 5M6 5h13v13",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
const airport = (code: string) =>
  GLOBAL_AIRPORTS.find((place) => place.code === code)!;
const city = (place: GlobalAirport) =>
  (place.code === "DPS" ? "Bali" : place.city) + ", " + place.country;
const dateLabel = (value: string) =>
  value
    ? new Date(value + "T12:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })
    : "";
function localDate(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
type Panel = "From" | "To" | "Dates" | "Travellers" | "Quote";

export interface BookingControls {
  plan: (destination?: string, origin?: string) => void;
}
export default function Hero({ ref }: { ref?: Ref<BookingControls> }) {
  const root = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);
  const [tripOpen, setTripOpen] = useState(false);
  const trip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = root.current;
    if (!hero || !window.IntersectionObserver) return;
    const watch = new IntersectionObserver(([entry]) => {
      setCompact(entry.boundingClientRect.bottom <= 0);
      hero.classList.toggle("offscreen", !entry.isIntersecting);
    });
    watch.observe(hero);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!tripOpen) return;
    function outside(e: PointerEvent) {
      if (!trip.current?.contains(e.target as Node)) setTripOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [tripOpen]);
  const [hotel, setHotel] = useState(false);
  const [from, setFrom] = useState(airport("LHR"));
  const [to, setTo] = useState(airport("HND"));
  const [round, setRound] = useState(true);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [counts, setCounts] = useState({
    Adults: 1,
    Children: 0,
    Infants: 0,
    Rooms: 1,
  });
  const [ages, setAges] = useState<number[]>([]);
  const [cabin, setCabin] = useState("economy");
  const [panel, setPanel] = useState<Panel>("From");
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState("idle");
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const range = hotel || round;
  const minEnd = new Date(start + "T12:00");
  if (hotel) minEnd.setDate(minEnd.getDate() + 1);
  const earliest = start ? localDate(minEnd) : localDate(new Date());
  const dates = start
    ? dateLabel(start) +
      (range ? " – " + (end && end >= earliest ? dateLabel(end) : "…") : "")
    : "Add dates";
  const total = counts.Adults + counts.Children + counts.Infants;
  const guests =
    total +
    (total === 1 ? " adult" : " travellers") +
    (hotel
      ? ", " + counts.Rooms + (counts.Rooms === 1 ? " room" : " rooms")
      : "");
  const title = hotel ? "Ready to" : "Ready for";
  function plan(destination?: string, origin?: string) {
    if (destination) {
      const place = airport(destination);
      if (origin) {
        setHotel(false);
        setFrom(airport(origin));
      } else if (from.code === destination)
        setFrom(
          to.code === destination
            ? airport(destination === "LHR" ? "JFK" : "LHR")
            : to,
        );
      setTo(place);
    }
    root.current?.scrollIntoView({ block: "start" });
    root.current
      ?.querySelector<HTMLButtonElement>(".sky-tabs [aria-pressed=true]")
      ?.focus({ preventScroll: true });
  }
  useImperativeHandle(ref, () => ({ plan }));
  function open(next: Panel) {
    setTripOpen(false);
    setVisible(true);
    setStatus("idle");
    setPanel(next);
    dialog.current?.showModal();
    requestAnimationFrame(() =>
      dialog.current?.querySelector<HTMLInputElement>("input")?.focus(),
    );
  }
  function search() {
    if (!hotel && from.code === to.code) return open("To");
    if (!start || start < localDate(new Date()) || (range && end < earliest))
      return open("Dates");
    open("Quote");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contact = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          service: hotel ? "hotel" : "flight",
          origin: hotel ? "" : city(from) + " (" + from.code + ")",
          destination: hotel ? city(to) : city(to) + " (" + to.code + ")",
          tripType: range ? "roundtrip" : "oneway",
          departureDate: start,
          returnDate: range ? end : "",
          adults: counts.Adults,
          children: counts.Children,
          infants: counts.Infants,
          childAges: ages,
          rooms: counts.Rooms,
          cabinClass: cabin,
        }),
      });
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }
  function field(
    id: Panel,
    label: string,
    value: string,
    icon: keyof typeof icons,
  ) {
    return (
      <button
        aria-haspopup="dialog"
        className="sky-field"
        data-field={id}
        title={value}
        onClick={() => open(id)}
      >
        <Icon name={icon} />
        <span>
          <small>{label}</small>
          <strong key={value}>{value}</strong>
        </span>
        <Icon name="down" />
      </button>
    );
  }
  return (
    <section
      id="booking"
      ref={root}
      className={"sky" + (hotel ? " stay" : "")}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        stage.current?.style.setProperty(
          "--bank",
          (event.clientX / rect.width - 0.5) * 5 + "deg",
        );
        stage.current?.style.setProperty(
          "--lift",
          ((event.clientY - rect.top) / rect.height - 0.5) * 16 + "px",
        );
      }}
      onPointerLeave={() => stage.current?.removeAttribute("style")}
    >
      {compact && (
        <button className="compact-booking" onClick={() => plan()}>
          {hotel ? <Icon name="bed" /> : <Plane />}
          <strong>{hotel ? to.city : from.code + " → " + to.code}</strong>
          <span>{dates}</span>
          <span>{guests}</span>
          <b>Edit search ↗</b>
        </button>
      )}
      <div className="sky-inner">
        <Header />
        <div className="sky-stage" ref={stage}>
          <div className="sky-copy">
            <h1 key={title}>
              <span>{title}</span>
              <span>{hotel ? "check in?" : "takeoff?"}</span>
            </h1>
            <p key={hotel ? city(to) : from.code + to.code}>
              {hotel ? city(to) : from.code + " → " + to.code}
            </p>
          </div>
          <div className="sun" aria-hidden="true">
            <div className="cloud far" />
            <div className="model">
              <div className="jet">
                <Image
                  unoptimized
                  priority
                  src="/jet.webp"
                  alt=""
                  width={1536}
                  height={1024}
                />
              </div>
              <div className="suite">
                <Image
                  unoptimized
                  loading="eager"
                  src="/suite.webp"
                  alt=""
                  width={1536}
                  height={1024}
                />
              </div>
            </div>
            <div className="cloud near" />
          </div>
        </div>
        <div className="console">
          <div className="sky-tabs">
            <button aria-pressed={!hotel} onClick={() => setHotel(false)}>
              <Plane />
              Flights
            </button>
            <button aria-pressed={hotel} onClick={() => setHotel(true)}>
              <Icon name="bed" />
              Hotels
            </button>
          </div>
          <div className="sky-fields">
            {!hotel && (
              <>
                <div
                  className="trip"
                  ref={trip}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                      setTripOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setTripOpen(false);
                      trip.current?.querySelector("button")?.focus();
                    }
                  }}
                >
                  <button
                    aria-expanded={tripOpen}
                    aria-label={
                      "Trip type, " + (round ? "Round trip" : "One way")
                    }
                    onClick={() => setTripOpen(!tripOpen)}
                  >
                    {round ? "Round trip" : "One way"}
                    <Icon name="down" />
                  </button>
                  {tripOpen && (
                    <div className="trip-options">
                      {["Round trip", "One way"].map((name, i) => (
                        <button
                          key={name}
                          aria-pressed={round === (i === 0)}
                          onClick={() => {
                            setRound(i === 0);
                            setTripOpen(false);
                            trip.current?.querySelector("button")?.focus();
                          }}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="origin">
                  {field("From", "From", from.city, "pin")}
                  <button
                    className="swap"
                    aria-label="Swap airports"
                    onClick={() => {
                      setFrom(to);
                      setTo(from);
                    }}
                  >
                    <Icon name="swap" />
                  </button>
                </div>
              </>
            )}
            {field(
              "To",
              hotel ? "Where to?" : "To",
              hotel ? city(to) : to.city,
              "pin",
            )}
            {field(
              "Dates",
              hotel ? "Check-in – Check-out" : "Dates",
              dates,
              "dates",
            )}
            {field(
              "Travellers",
              hotel ? "Guests & rooms" : "Travellers",
              guests,
              "people",
            )}
            <button className="sky-cta" onClick={search}>
              Search {hotel ? "hotels" : "flights"} <Icon name="arrow" />
            </button>
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        data-panel={panel}
        onClose={() => setVisible(false)}
        aria-labelledby="panel-title"
        onCancel={(e) => {
          if (status === "sending") e.preventDefault();
        }}
        onClick={(e) => {
          if (e.target === dialog.current && status !== "sending")
            dialog.current.close();
        }}
      >
        <div className="sky-panel">
          <button
            className="close"
            disabled={status === "sending"}
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <h2 id="panel-title">
            {panel === "Quote"
              ? status === "sent"
                ? "Request received"
                : "Get a personal quote"
              : hotel
                ? {
                    To: "Where to?",
                    Dates: "Your stay",
                    Travellers: "Guests & rooms",
                    From: "From",
                  }[panel]
                : panel === "From"
                  ? "Flying from"
                  : panel === "To"
                    ? "Flying to"
                    : panel === "Dates"
                      ? "Travel dates"
                      : panel}
          </h2>
          {visible && (panel === "From" || panel === "To") && (
            <AirportAutocomplete
              airports={GLOBAL_AIRPORTS}
              citiesOnly={hotel}
              exclude={
                hotel ? undefined : panel === "From" ? to.code : from.code
              }
              onSelect={(place) => {
                if (panel === "From") setFrom(place);
                else setTo(place);
                dialog.current?.close();
              }}
            />
          )}
          {visible && panel === "Dates" && (
            <DateRangePicker
              departureDate={start}
              returnDate={range && end >= earliest ? end : ""}
              onDepartureDateChange={setStart}
              onReturnDateChange={setEnd}
              tripType={range ? "roundtrip" : "oneway"}
              hotel={hotel}
              onDone={() => dialog.current?.close()}
            />
          )}
          {panel === "Travellers" && (
            <>
              <TravelersDropdown
                adults={counts.Adults}
                childrenCount={counts.Children}
                infants={counts.Infants}
                childAges={ages}
                onAdultsChange={(Adults) => setCounts({ ...counts, Adults })}
                onChildrenChange={(Children, childAges) => {
                  setCounts({ ...counts, Children });
                  setAges(childAges);
                }}
                onInfantsChange={(Infants) => setCounts({ ...counts, Infants })}
              />
              {hotel && (
                <div className="counter">
                  Rooms
                  <button
                    aria-label="Remove room"
                    disabled={counts.Rooms <= 1}
                    onClick={() =>
                      setCounts({ ...counts, Rooms: counts.Rooms - 1 })
                    }
                  >
                    −
                  </button>
                  <b key={counts.Rooms}>{counts.Rooms}</b>
                  <button
                    aria-label="Add room"
                    onClick={() =>
                      setCounts({ ...counts, Rooms: counts.Rooms + 1 })
                    }
                  >
                    +
                  </button>
                </div>
              )}
              {!hotel && (
                <fieldset className="cabins">
                  <legend>Cabin class</legend>
                  {Object.entries({
                    economy: "Economy",
                    premium: "Premium Economy",
                    business: "Business",
                    first: "First Class",
                  }).map(([id, name]) => (
                    <button
                      key={id}
                      aria-pressed={cabin === id}
                      onClick={() => setCabin(id)}
                    >
                      {name}
                    </button>
                  ))}
                </fieldset>
              )}
              <button
                className="sky-cta"
                onClick={() => dialog.current?.close()}
              >
                Done
              </button>
            </>
          )}
          {panel === "Quote" &&
            (status === "sent" ? (
              <p>
                Our concierge team will contact you with options for {to.city}.
              </p>
            ) : (
              <form onSubmit={submit}>
                <b className="quote-details">
                  {hotel ? city(to) : from.code + " → " + to.code} · {dates} ·{" "}
                  {guests}
                </b>
                <p>
                  Our concierge will check availability and call you with
                  prices. No booking or payment is made here.
                </p>
                <label>
                  Name
                  <input name="name" required autoComplete="name" />
                </label>
                <label>
                  Phone
                  <input type="tel" name="phone" required autoComplete="tel" />
                </label>
                <label>
                  Email (optional)
                  <input type="email" name="email" autoComplete="email" />
                </label>
                <label>
                  Best time to call
                  <select name="callTime">
                    <option>Any time</option>
                    <option>Morning</option>
                    <option>Afternoon</option>
                    <option>Evening</option>
                  </select>
                </label>
                {status === "error" && (
                  <p role="alert">
                    Couldn’t send your request. Try again or call{" "}
                    <a href="tel:8882258864">888 225 8864</a>.
                  </p>
                )}
                <button className="sky-cta" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Request quote"}
                </button>
              </form>
            ))}
        </div>
      </dialog>
    </section>
  );
}
