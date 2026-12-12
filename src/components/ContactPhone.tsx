import { useState, useRef } from "react";

const codes = `US1 GB44 IN91 AE971 CA1 AU61
AF93 AL355 DZ213 AS1 AD376 AO244 AI1 AG1 AR54 AM374 AW297 AT43 AZ994
BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BM1 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257
KH855 CM237 CV238 KY1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420
DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689
GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1 GP590 GU1 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36
IS354 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996
LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1 MA212 MZ258 MM95
NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 NF672 KP850 MK389 MP1 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250
BL590 SH290 KN1 LC1 MF590 PM508 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963
TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1 TN216 TR90 TM993 TC1 TV688 UG256 UA380 UY598 UZ998 VU678 VA39 VE58 VN84 VG1 VI1 WF681 YE967 ZM260 ZW263`.split(
  /\s+/,
);
const names = new Intl.DisplayNames(["en"], { type: "region" });
const countries = codes.map((item) => {
  const id = item.slice(0, 2);
  return {
    id,
    name: names.of(id) || id,
    dial: "+" + item.slice(2),
    flag: String.fromCodePoint(
      ...Array.from(id, (c) => 127397 + c.charCodeAt(0)),
    ),
  };
});
export function normalizePhone(region: string, value: string) {
  const dial = countries.find((c) => c.id === region)!.dial;
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (value.trim().startsWith("+")) return "+" + digits;
  if (dial === "+1" && digits.length === 11 && digits.startsWith("1"))
    return "+" + digits;
  return (
    dial +
    (["GB", "AU", "IN", "AE", "FR", "DE", "NZ", "ZA", "JP"].includes(region)
      ? digits.replace(/^0/, "")
      : digits)
  );
}
export default function ContactPhone({
  region,
  value,
  change,
}: {
  region: string;
  value: string;
  change: (region: string, value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [touched, setTouched] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const current = countries.find((c) => c.id === region)!;
  const matches = countries.filter((c) =>
    (c.name + " " + c.dial + " " + c.id)
      .toLowerCase()
      .includes(filter.toLowerCase().trim()),
  );
  const number = normalizePhone(region, value);
  const valid =
    /^\+[1-9]\d{6,14}$/.test(number) &&
    (!number.startsWith("+1") || number.length === 12);
  function choose(id: string) {
    change(id, value);
    setOpen(false);
    input.current?.focus();
  }
  return (
    <div
      className="phone-field"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
          input.current?.focus();
        }
      }}
    >
      <label htmlFor="quote-number">Phone number</label>
      <div className="phone-row">
        <button
          type="button"
          aria-expanded={open}
          aria-label={"Country code, " + current.name + " " + current.dial}
          onClick={() => {
            setFilter("");
            setOpen(!open);
          }}
        >
          <span aria-hidden="true">{current.flag}</span>
          <span>{current.dial}</span>
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <input
          id="quote-number"
          name="phone"
          ref={(el) => {
            input.current = el;
            el?.setCustomValidity(
              valid || !value ? "" : "Check the country code and phone number.",
            );
          }}
          type="tel"
          inputMode="numeric"
          required
          autoComplete="tel-national"
          placeholder="Phone number"
          value={value}
          onBlur={() => setTouched(true)}
          onInvalid={() => setTouched(true)}
          onChange={(e) => {
            let raw = e.target.value.replace(/[^0-9+ ().-]/g, "");
            if (raw.startsWith("+")) {
              const digits = raw.replace(/\D/g, "");
              const match = [current, ...countries].find((c) =>
                ("+" + digits).startsWith(c.dial),
              );
              if (match && digits.length >= 7) {
                change(match.id, digits.slice(match.dial.length - 1));
                return;
              }
            }
            if (
              current.dial === "+1" &&
              !raw.startsWith("+") &&
              raw.length > value.length
            )
              raw = raw
                .replace(/\D/g, "")
                .replace(/^1(?=\d{10}$)/, "")
                .replace(
                  /^(\d{3})(\d{1,3})(\d*)$/,
                  (_, a, b, c) => a + " " + b + (c ? " " + c : ""),
                );
            change(region, raw);
          }}
        />
      </div>
      {touched && !valid && (
        <small role="alert">Check your country code and phone number.</small>
      )}
      {open && (
        <div className="dial-list">
          <input
            type="search"
            aria-label="Search countries"
            placeholder="Country or calling code"
            ref={(el) => el?.focus()}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (matches.length) choose(matches[0].id);
              }
            }}
          />
          {matches.map((c) => (
            <button type="button" key={c.id} onClick={() => choose(c.id)}>
              {c.flag} {c.name}
              <b>{c.dial}</b>
            </button>
          ))}
          {!matches.length && <p>No matching country</p>}
        </div>
      )}
    </div>
  );
}
