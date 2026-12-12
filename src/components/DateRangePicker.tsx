"use client";

import { useState } from "react";

interface DateRangePickerProps {
  departureDate: string;
  returnDate: string;
  onDepartureDateChange: (value: string) => void;
  onReturnDateChange: (value: string) => void;
  tripType: "oneway" | "roundtrip";
  onDone: () => void;
  hotel: boolean;
}

function iso(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
const label = (value: string) =>
  value
    ? new Date(value + "T12:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Select date";

export default function DateRangePicker({
  departureDate,
  returnDate,
  onDepartureDateChange,
  onReturnDateChange,
  tripType,
  onDone,
  hotel,
}: DateRangePickerProps) {
  const today = iso(new Date());
  const single = tripType === "oneway";
  const [start, setStart] = useState(
    departureDate >= today ? departureDate : "",
  );
  const [end, setEnd] = useState(single || !start ? "" : returnDate);
  const [hover, setHover] = useState("");
  const [month, setMonth] = useState(
    () => new Date((start || today).slice(0, 7) + "-01T12:00"),
  );
  const year = month.getFullYear(),
    m = month.getMonth();
  const waiting = !single && !!start && !end;
  const last = end || (waiting && hover > start ? hover : "");
  const nights = end ? (Date.parse(end) - Date.parse(start)) / 86400000 : 0;
  function choose(value: string) {
    if (waiting && value >= start && (!hotel || value !== start)) setEnd(value);
    else {
      setStart(value);
      setEnd("");
    }
    setHover("");
  }
  function apply() {
    onDepartureDateChange(start);
    onReturnDateChange(end);
    onDone();
  }
  return (
    <div className="calendar">
      <div className="cal-values" aria-live="polite">
        <button
          aria-pressed={!waiting}
          onClick={() => {
            setStart("");
            setEnd("");
          }}
        >
          <small>{hotel ? "Check-in" : "Departure"}</small>
          {label(start)}
        </button>
        {!single && (
          <button
            disabled={!start}
            aria-pressed={waiting}
            onClick={() => setEnd("")}
          >
            <small>{hotel ? "Check-out" : "Return"}</small>
            {label(end)}
          </button>
        )}
      </div>
      <div className="month">
        <button
          aria-label="Previous month"
          disabled={iso(month).slice(0, 7) <= today.slice(0, 7)}
          onClick={() => setMonth(new Date(year, m - 1, 1))}
        >
          ‹
        </button>
        <strong aria-live="polite">
          {month.toLocaleDateString("en-GB", {
            month: "long",
            year: "numeric",
          })}
        </strong>
        <button
          aria-label="Next month"
          onClick={() => setMonth(new Date(year, m + 1, 1))}
        >
          ›
        </button>
      </div>
      <div className="days" key={iso(month)} onMouseLeave={() => setHover("")}>
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <small key={day}>{day}</small>
        ))}
        {Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, i) => {
          const date = new Date(year, m, i + 1),
            value = iso(date);
          return (
            <button
              key={value}
              style={
                i === 0 ? { gridColumnStart: month.getDay() + 1 } : undefined
              }
              aria-label={label(value)}
              aria-current={value === today ? "date" : undefined}
              disabled={value < today || (hotel && waiting && value === start)}
              aria-pressed={value === start || value === end}
              className={value > start && value <= last ? "between" : ""}
              onMouseEnter={() => setHover(value)}
              onFocus={() => setHover(value)}
              onClick={() => choose(value)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="cal-end">
        <button
          disabled={!start}
          onClick={() => {
            setStart("");
            setEnd("");
            setHover("");
          }}
        >
          Clear
        </button>
        <button
          className="sky-cta"
          disabled={!start || waiting}
          onClick={apply}
        >
          {waiting
            ? hotel
              ? "Select check-out"
              : "Select return"
            : hotel && end
              ? "Apply · " + nights + (nights === 1 ? " night" : " nights")
              : "Apply dates"}
        </button>
      </div>
    </div>
  );
}
