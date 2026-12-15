const promises = [
  [
    "Hand-picked options",
    "Domestic trips and holidays from India.",
    "M3 4h10l8 8-9 9-9-9z M8 8h.01 M10 13l2 2 4-4",
  ],
  [
    "A real travel expert",
    "Your departure city, budget and preferences.",
    "M3 13v-2a9 9 0 0 1 18 0v5q0 5-8 5 M3 12h4v6H5q-2 0-2-2z M21 12h-4v6h3 M12 21h-1",
  ],
  [
    "24/7 support",
    "Help when your plans change en route.",
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2",
  ],
];
export default function WhyTickToFly() {
  return (
    <ul className="wrap promises">
      {promises.map(([title, detail, path]) => (
        <li key={title}>
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} />
          </svg>
          <div>
            <strong>{title}</strong>
            <p>{detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
