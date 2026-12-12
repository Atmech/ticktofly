"use client";

import { useState, useRef } from "react";
import type { GlobalAirport } from "@/data/globalAirports";

interface AirportAutocompleteProps {
  airports: GlobalAirport[];
  citiesOnly: boolean;
  exclude?: string;
  onSelect: (airport: GlobalAirport) => void;
}
export default function AirportAutocomplete({
  airports,
  citiesOnly,
  exclude,
  onSelect,
}: AirportAutocompleteProps) {
  const [value, setValue] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [visibleCount, setVisibleCount] = useState(50);
  const list = useRef<HTMLDivElement>(null);
  const term = value.trim().toLowerCase();
  const seen = new Set<string>();
  const matchingAirports = airports.filter((airport) => {
    if (
      airport.code === exclude ||
      ![
        airport.code,
        airport.city,
        airport.country,
        airport.name,
        airport.code === "DPS" ? "Bali" : "",
      ].some((item) => item.toLowerCase().includes(term))
    )
      return false;
    const key = airport.city + ", " + airport.country;
    if (citiesOnly && seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const filteredAirports = matchingAirports.slice(0, visibleCount);
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && filteredAirports.length) {
      e.preventDefault();
      onSelect(filteredAirports[Math.max(highlightedIndex, 0)]);
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(
        filteredAirports.length - 1,
        Math.max(0, highlightedIndex + (e.key === "ArrowDown" ? 1 : -1)),
      );
      setHighlightedIndex(next);
      list.current?.children[next]?.scrollIntoView({ block: "nearest" });
    }
  };
  return (
    <>
      <div className="location-input">
        <input
          type="search"
          value={value}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setValue(e.target.value);
            setHighlightedIndex(-1);
            setVisibleCount(50);
          }}
          autoComplete="off"
          placeholder={citiesOnly ? "Search cities" : "City or airport code"}
          aria-label="Search locations"
        />
      </div>
      <small className="location-hint" aria-live="polite">
        {term ? "Matching locations" : citiesOnly ? "Cities" : "Airports"}
      </small>
      <div className="locations" ref={list}>
        {filteredAirports.map((airport, index) => (
          <button
            key={airport.code}
            type="button"
            onClick={() => onSelect(airport)}
            className={index === highlightedIndex ? "bg-blue-50" : ""}
          >
            <span>
              {airport.code === "DPS" ? "Bali (Denpasar)" : airport.city},{" "}
              {airport.country}
              {!citiesOnly && <small>{airport.name}</small>}
            </span>
            {!citiesOnly && <b>{airport.code}</b>}
          </button>
        ))}
        {!filteredAirports.length && (
          <p>
            Try another city or{" "}
            <a
              href="#contact"
              onClick={(e) => e.currentTarget.closest("dialog")?.close()}
            >
              contact us
            </a>
            .
          </p>
        )}
        {matchingAirports.length > visibleCount && (
          <button type="button" onClick={() => setVisibleCount((count) => count + 50)}>
            Show more {citiesOnly ? "cities" : "airports"} ({matchingAirports.length - visibleCount} remaining)
          </button>
        )}
      </div>
    </>
  );
}
