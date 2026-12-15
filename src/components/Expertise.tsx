const steps = [
  [
    "Tell us your plans",
    "Share your departure city in India, dates and who’s travelling. Planning around school holidays, a festival or a family visit? Tell us what matters.",
  ],
  [
    "Compare your options",
    "Your travel expert checks flights and stays, then shares prices, timings and alternatives for your domestic or international trip.",
  ],
  [
    "Choose your trip",
    "Confirm the itinerary and terms with your expert. If plans change, you can reach our team around the clock.",
  ],
];
const questions = [
  [
    "Can I book domestic and international trips from India?",
    "Yes. Share your Indian departure city and destination. We can help plan domestic breaks and international holidays, including flights, hotels and transfers.",
  ],
  [
    "Can you plan a holiday for my family?",
    "Share your children’s ages, preferred dates, room needs and any meal or accessibility preferences. We’ll use these details to find options for your family.",
  ],
  [
    "Does a search reserve my trip?",
    "No. Choose your dates and request a quote. A concierge will contact you with options before you decide whether to book.",
  ],
  [
    "Can I plan a multi-city trip?",
    "Yes. Call us with your departure city, stops and dates. We can coordinate flights, accommodation and transfers across the itinerary.",
  ],
  [
    "Can you arrange travel for a group?",
    "Yes. Send us the group size, departure cities, dates and room preferences so we can look at options together.",
  ],
  [
    "Can I change or cancel a booking?",
    "Please contact us with your booking reference. Changes, refunds and fees depend on your airline, hotel and booking terms.",
  ],
  [
    "How do I speak to someone?",
    "Request a callback with your +91 number and preferred time, or email info@ticktofly.com. You can also call our sales team on +1 888 225 8864 or support on +1 475 454 5043. International calling charges may apply.",
  ],
];
export default function Expertise() {
  return (
    <>
      <section className="concierge block-space" id="expertise">
        <div className="wrap split">
          <div>
            <h2>
              Meet your travel
              <br />
              concierge.
            </h2>
            <a className="pill" href="tel:+18882258864">
              Talk to an expert <span>↗</span>
            </a>
          </div>
          <ol>
            {steps.map(([title, body], i) => (
              <li key={title}>
                <b>0{i + 1}</b>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="wrap split block-space" id="faq">
        <h2>Before you fly.</h2>
        <div>
          {questions.map(([title, answer]) => (
            <details name="faqs" key={title}>
              <summary>{title}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
