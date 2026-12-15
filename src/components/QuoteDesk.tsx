import { useRef, type FormEvent } from "react";
import Image from "next/image";
import { Plane } from "./Header";
import ContactPhone from "./ContactPhone";
import type { GlobalAirport } from "@/data/globalAirports";
import "./quote.css";

export const blankContact = {
  name: "",
  region: "IN",
  phone: "",
  email: "",
  method: "Call",
  time: "Any time",
  notes: "",
  flexible: false,
  extra: false,
};
type Contact = typeof blankContact;
interface Props {
  from: GlobalAirport;
  to: GlobalAirport;
  hotel: boolean;
  vacation: boolean;
  start: string;
  end: string;
  guests: string;
  cabin: string;
  group: boolean;
  contact: Contact;
  change: (value: Contact) => void;
  status: string;
  reference: string;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  close: () => void;
  restart: () => void;
}
const label = (day: string) =>
  new Date(day + "T12:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export default function QuoteDesk({
  from,
  to,
  hotel,
  vacation,
  start,
  end,
  guests,
  cabin,
  group,
  contact,
  change,
  status,
  reference,
  submit,
  close,
  restart,
}: Props) {
  const touch = useRef<number | null>(null);
  const sent = status === "sent",
    busy = status === "sending",
    call = contact.method === "Call";
  const city = to.code === "DPS" ? "Bali" : to.city;
  const update = (patch: Partial<Contact>) => change({ ...contact, ...patch });
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const prompt = vacation
    ? "Hotel preferences, meal preferences, budget…"
    : hotel
      ? "Room type, accessibility, late arrival…"
      : group
        ? "Group arrangements, seating, luggage…"
        : cabin === "economy"
          ? "Preferred airlines, budget, special assistance…"
          : "Preferred airlines, seats or lounge access…";
  return (
    <div className={"desk" + (sent ? " received" : "")}>
      <div
        className="grip"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (
            !busy &&
            touch.current !== null &&
            e.changedTouches[0].clientY - touch.current > 72
          )
            close();
          touch.current = null;
        }}
      />
      <div className="ticket">
        <div className="ticket-top">
          <Image
            src="/new_logo.jpeg"
            width={36}
            height={36}
            unoptimized
            alt="Ticktofly"
          />
          {vacation
            ? "Holiday package"
            : hotel
              ? "Hotel enquiry"
              : end
                ? "Round trip"
                : "One way"}
          {!sent && (
            <button
              disabled={busy}
              type="button"
              onClick={close}
              aria-label="Edit itinerary"
            >
              Edit
            </button>
          )}
        </div>
        {hotel ? (
          <div className="keycard">
            <strong>{city}</strong>
            <span>{to.country}</span>
          </div>
        ) : (
          <div className="airline">
            <div>
              {from.code}
              <small>{from.city}</small>
            </div>
            <i>
              <Plane />
            </i>
            <div>
              {to.code}
              <small>{to.city}</small>
            </div>
          </div>
        )}
        <div className="ticket-dates">
          <div>
            <small>{hotel ? "Check-in" : "Departure"}</small>
            {label(start)}
          </div>
          {end && (
            <div>
              <small>{hotel ? "Check-out" : "Return"}</small>
              {label(end)}
            </div>
          )}
        </div>
        <div className="tear">
          {guests}
          {!hotel &&
            " · " +
              (cabin === "premium"
                ? "Premium Economy"
                : cabin[0].toUpperCase() + cabin.slice(1))}
        </div>
        {sent && <strong className="stamp">Enquiry received</strong>}
      </div>
      {sent ? (
        <div className="receipt" role="status">
          <h2 id="panel-title">
            Thanks, {contact.name.trim().split(/\s+/)[0]}!
          </h2>
          <p>
            Our travel team will check availability in {city} and{" "}
            {call ? "call" : "email"} you with options. Your trip hasn’t been
            booked yet.
          </p>
          <div className="ref">
            Enquiry reference <strong>{reference}</strong>
          </div>
          <button className="sky-cta" onClick={close}>
            Done
          </button>
          <button className="again" onClick={restart}>
            Plan another trip ↗
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <h2 id="panel-title">
            {hotel ? "Your stay in " + city : "Let’s get you to " + city}.
          </h2>
          <p>Plan your trip from India with a personalised quote from our travel team.</p>
          <fieldset disabled={busy}>
            <label>
              Full name
              <input
                autoComplete="name"
                required
                pattern=".*\S.*"
                maxLength={100}
                name="name"
                placeholder="Your full name"
                value={contact.name}
                onChange={(e) => update({ name: e.target.value })}
              />
            </label>
            <fieldset className="pref">
              <legend>How should we reach you?</legend>
              {["Call", "Email"].map((method) => (
                <button
                  key={method}
                  type="button"
                  aria-pressed={contact.method === method}
                  onClick={() => update({ method })}
                >
                  {method === "Call" ? "Call me" : "Email me"}
                </button>
              ))}
            </fieldset>
            {call ? (
              <div className="adaptive">
                <ContactPhone
                  region={contact.region}
                  value={contact.phone}
                  change={(region, phone) => update({ region, phone })}
                />
                <fieldset className="pref times">
                  <legend>
                    Best time to call <small>{zone.replaceAll("_", " ")}</small>
                  </legend>
                  {["Any time", "Morning", "Afternoon", "Evening"].map(
                    (time) => (
                      <button
                        key={time}
                        type="button"
                        aria-pressed={contact.time === time}
                        onClick={() => update({ time })}
                      >
                        {time}
                      </button>
                    ),
                  )}
                </fieldset>
              </div>
            ) : (
              <label className="adaptive">
                Email address
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={contact.email}
                  onChange={(e) => update({ email: e.target.value })}
                />
              </label>
            )}
            <button
              type="button"
              className="extra"
              aria-expanded={contact.extra}
              onClick={() => update({ extra: !contact.extra })}
            >
              {contact.extra ? "−" : "+"}{" "}
              {contact.notes || contact.flexible
                ? "Trip preferences"
                : "Anything else?"}
            </button>
            {contact.extra && (
              <div className="adaptive">
                <textarea
                  maxLength={800}
                  aria-label="Trip preferences"
                  placeholder={prompt}
                  value={contact.notes}
                  onChange={(e) => update({ notes: e.target.value })}
                />
                <label className="flex-days">
                  <input
                    type="checkbox"
                    checked={contact.flexible}
                    onChange={(e) => update({ flexible: e.target.checked })}
                  />
                  My dates are flexible by up to 3 days
                </label>
              </div>
            )}
          </fieldset>
          {status === "error" && (
            <p role="alert">
              Couldn’t send your enquiry. Try again or call{" "}
              <a href="tel:+18882258864">888 225 8864</a>.
            </p>
          )}
          <div className="send-quote">
            <button className="sky-cta" disabled={busy}>
              {busy ? "Sending…" : "Get my personalised quote"} <Plane />
            </button>
            <small>Free enquiry · No booking or payment</small>
          </div>
        </form>
      )}
    </div>
  );
}
