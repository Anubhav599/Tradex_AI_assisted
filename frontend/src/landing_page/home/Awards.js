import React from "react";

function Awards() {
  return (
    <section className="container feature-intro">
      <span className="eyebrow">The TradeX platform</span>
      <div className="feature-intro-heading">
        <h2>A clearer view of your investing.</h2>
        <p>Explore a thoughtfully designed portfolio demo. Follow a simulated watchlist, review sample holdings, and see how an investing dashboard can fit together.</p>
      </div>
      <div className="feature-cards">
        <article><span>01</span><h3>Market watch</h3><p>Browse 50 sample companies with simulated price updates.</p></article>
        <article><span>02</span><h3>Portfolio insights</h3><p>See sample holdings, positions, orders, and portfolio totals in one place.</p></article>
        <article><span>03</span><h3>Learn by exploring</h3><p>Try the dashboard and ask the TradeX support assistant how the demo works.</p></article>
      </div>
    </section>
  );
}

export default Awards;
