import React from "react";
import { Link } from "react-router-dom";

function OpenAccount() {
  return (
    <section className="account-cta">
      <h2>Ready to take the next step?</h2>
      <p>Get started with a simple, low-cost investing account.</p>
      <Link className="primary-action" to="/signup">Create your account <span aria-hidden="true">→</span></Link>
    </section>
  );
}

export default OpenAccount;
