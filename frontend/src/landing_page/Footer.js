import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" aria-label="TradeX home"><img src="/tradex-full.png" alt="TradeX" /></Link>
          <p>Investing for everyone.<br />Built around simplicity and transparency.</p>
          <small>© 2026 TradeX demo experience</small>
        </div>
        <div><h3>Company</h3><Link to="/about">About</Link><Link to="/product">Products</Link><Link to="/pricing">Pricing</Link><Link to="/signup">Open an account</Link></div>
        <div><h3>Resources</h3><Link to="/support">Support centre</Link><Link to="/pricing">Brokerage & charges</Link><Link to="/product">Investor education</Link><a href="http://localhost:3001">Dashboard demo ↗</a></div>
        <div className="footer-note"><span className="eyebrow">A note on this project</span><p>This is a portfolio demo with simulated sample market prices. It is not an investment service and does not provide financial advice.</p></div>
      </div>
      <div className="footer-legal">Investments are subject to market risks. Please read all scheme related documents carefully before investing.</div>
    </footer>
  );
}

export default Footer;

