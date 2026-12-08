import React from "react";
import { Link } from "react-router-dom";

function Stats() {
  return (
    <section className="container trust-section">
      <div>
        <span className="eyebrow">Designed for clarity</span>
        <h2>Everything you need to explore the demo.</h2>
        <p>Move between a live-feeling sample watchlist, portfolio summaries, holdings, positions and order history. Values update for visual demonstration only.</p>
        <div className="trust-links"><Link to="/product">Explore the platform →</Link><a href="http://localhost:3001">Open the dashboard ↗</a></div>
      </div>
      <img src="/media/images/ecosystem.png" alt="Illustration of the TradeX portfolio dashboard" />
    </section>
  );
}

export default Stats;
