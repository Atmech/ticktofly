import Brand from "./Brand";

export function Plane() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path
        transform="rotate(53 12 12)"
        d="M10.6 4Q12 -2 13.4 4L14 9 23 14V16L14 13.5 13 19 16 21V22L12 21 8 22V21L11 19 10 13.5 1 16V14L10 9Z"
      />
    </svg>
  );
}

export default function Header() {
  return (
    <header className="sky-nav">
      <Brand />
      <nav>
        <details
          className="sky-menu"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              event.currentTarget.open = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.currentTarget.open = false;
              e.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary>Explore</summary>
          <div>
            {[
              "Destinations",
              "Routes",
              "Services",
              "Expertise",
              "FAQ",
              "Contact",
            ].map((label) => (
              <a
                key={label}
                href={"#" + label.toLowerCase()}
                onClick={(e) =>
                  e.currentTarget.closest("details")?.removeAttribute("open")
                }
              >
                {label}
              </a>
            ))}
          </div>
        </details>
        <a href="#faq">Help</a>
        <a href="tel:8882258864">Call us</a>
      </nav>
    </header>
  );
}
