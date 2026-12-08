import React from "react";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="landing-hero">
      <div className="landing-hero-copy">
        <span className="eyebrow">Investing, made clear</span>
        <h1>Build your future,<br /><span>one investment at a time.</span></h1>
        <p>One simple platform to invest in stocks, mutual funds, bonds and more.</p>
        <div className="hero-actions">
          <Link className="primary-action" to="/signup">Open an account <span aria-hidden="true">→</span></Link>
          <a className="secondary-action" href="http://localhost:3001">Explore the demo <span aria-hidden="true">↗</span></a>
        </div>
        <small className="hero-note">Simple pricing. Thoughtful tools. Your decisions.</small>
      </div>
      <div className="landing-hero-art"><img src="/media/images/homeHero.png" alt="A preview of the TradeX investing platform" /></div>
    </section>
  );
}

export default Hero;
