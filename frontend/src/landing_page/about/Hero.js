import React from "react";

function Hero() {
  return (
    <section className="container about-intro">
      <span className="eyebrow">About TradeX</span>
      <h1>A portfolio demo built to make investing tools easier to explore.</h1>
      <p>TradeX brings the public site and sample trading dashboard together in one responsive experience. Prices, holdings, positions, and orders are illustrative demo data; the project is not connected to a broker.</p>
      <div className="about-values"><div><strong>50</strong><span>sample companies</span></div><div><strong>One</strong><span>connected dashboard</span></div><div><strong>Gemini</strong><span>optional support assistant</span></div></div>
    </section>
  );
}

export default Hero;
