import Brand from "./Brand";
export default function Footer() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Brand />
            <p>
              Personal travel planning for Indian travellers, from domestic breaks to holidays around the world.
            </p>
          </div>
          <nav aria-label="Explore Ticktofly">
            <a href="#destinations">Destinations</a>
            <a href="#routes">Popular routes</a>
            <a href="#services">Experiences</a>
            <a href="#expertise">Travel concierge</a>
            <a href="#faq">FAQs</a>
          </nav>
          <address>
            <a href="tel:+14754545043">Support · +1 475 454 5043</a>
            <a href="tel:+18882258864">Sales · +1 888 225 8864</a>
            <a href="mailto:info@ticktofly.com">info@ticktofly.com</a>
            <a href="https://www.instagram.com/ticktofly/">Instagram ↗</a>
          </address>
        </div>
        <div className="foot-base">
          © {new Date().getFullYear()} TickToFly Inc.
          <a href="#booking">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
