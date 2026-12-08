import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [
  ["Signup", "/signup"],
  ["About", "/about"],
  ["Products", "/product"],
  ["Pricing", "/pricing"],
  ["Support", "/support"],
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link className="site-brand" to="/" aria-label="TradeX home">
          <img src="/tradex-full.png" alt="TradeX" />
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
        <div className={`site-nav-links ${menuOpen ? "is-open" : ""}`}>
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "site-nav-link active" : "site-nav-link"}>
              {label}
            </NavLink>
          ))}
          <a className="site-nav-link dashboard-link" href="http://localhost:3001">Dashboard <span aria-hidden="true">↗</span></a>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;

