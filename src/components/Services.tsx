import Image from "next/image";
import { useState } from "react";
const experiences = [
  [
    "Luxury",
    "Somewhere just for you.",
    "A private villa, a quiet beach and a transfer timed to your arrival. Tell us what would make the stay yours.",
    "1571896349842-33c89424de2d",
  ],
  [
    "Adventure",
    "Take the long way.",
    "Build a trip around a trail, a dive or a wildlife tour. We’ll connect the flights, local guides and overnight stops.",
    "1682687220742-aba13b6e50ba",
  ],
  [
    "Culture",
    "Stay a little longer.",
    "From neighbourhood food walks to temple visits, leave room for the people and places that make a city yours.",
    "1528181304800-259b08848526",
  ],
  [
    "Honeymoon",
    "Just the two of you.",
    "Choose the pace, from a week by the water to a few days in each city. We’ll coordinate the stays and special requests.",
    "1540541338287-41700207dee6",
  ],
  [
    "Corporate",
    "Everyone in the right place.",
    "Share your meeting dates and departure cities. We’ll coordinate flights, hotels and transfers for the whole team.",
    "1517457373958-b7bdd4587205",
  ],
];
export default function Services() {
  const [index, setIndex] = useState(0);
  const [label, title, copy, photo] = experiences[index];
  return (
    <section className="wrap block-space" id="services">
      <h2>Your kind of getaway.</h2>
      <div className="styles">
        {experiences.map(([name], i) => (
          <button
            key={name}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="experience" key={label}>
        <div aria-live="polite">
          <h3>{title}</h3>
          <p>{copy}</p>
          <a
            className="pill"
            href={
              "mailto:info@ticktofly.com?subject=" +
              encodeURIComponent(label + " travel enquiry")
            }
          >
            Plan with an expert <span>↗</span>
          </a>
        </div>
        <div className="porthole">
          <Image
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
            unoptimized
            fill
            alt=""
            src={
              "https://images.unsplash.com/photo-" +
              photo +
              "?auto=format&fit=crop&w=1200&q=82"
            }
          />
        </div>
      </div>
    </section>
  );
}
