"use client";

import { useRef } from "react";
import Hero, { type BookingControls } from "@/components/Hero";
import WhyTickToFly from "@/components/WhyTickToFly";
import Expertise from "@/components/Expertise";
import Services from "@/components/Services";
import Destinations from "@/components/Destinations";
import FlightRoutes from "@/components/FlightRoutes";
import Footer from "@/components/Footer";
import "./journey.css";

export default function Home() {
  const booking = useRef<BookingControls>(null);
  const plan = (destination?: string, origin?: string) =>
    booking.current?.plan(destination, origin);
  return (
    <div className="journey">
      <main>
        <Hero ref={booking} />
        <WhyTickToFly />
        <Destinations plan={plan} />
        <FlightRoutes plan={plan} />
        <Services />
        <Expertise />
        <section className="sendoff">
          <div className="wrap">
            <h2>
              Ready when
              <br />
              you are.
            </h2>
            <button className="pill" onClick={() => plan()}>
              Plan my trip <span>↗</span>
            </button>
            <a href="tel:+18882258864">Talk to an expert</a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
