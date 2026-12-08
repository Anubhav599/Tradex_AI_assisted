import React, { useEffect, useState } from "react";
import axios from "axios";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const Positions = () => {
  const [positions, setPositions] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get("/allPositions")
      .then((response) => setPositions(response.data))
      .catch(() => setError("Could not load positions. Check that the backend is running."));
  }, []);

  return (
    <>
      <div className="page-heading"><div><h2 className="title">Positions <span>({positions.length})</span></h2><p>Open demo trades, including intraday and delivery products.</p></div></div>
      {error && <p className="data-error" role="alert">{error}</p>}
      {!error && positions.length === 0 ? <p className="empty-data">Loading sample positions…</p> : (
        <div className="order-table">
          <table>
            <thead><tr><th>Product</th><th>Instrument</th><th>Qty.</th><th>Avg.</th><th>LTP</th><th>P&amp;L</th><th>Day chg.</th></tr></thead>
            <tbody>{positions.map((stock) => {
              const qty = Number(stock.qty || 0);
              const avg = Number(stock.avg || 0);
              const price = Number(stock.price || 0);
              const pnl = (price - avg) * qty;
              return (
                <tr key={stock._id || stock.name}>
                  <td>{stock.product || "CNC"}{stock.isDemo && <small className="demo-data-tag">DEMO</small>}</td>
                  <td>{stock.name}</td><td>{qty}</td><td>{money(avg)}</td><td>{money(price)}</td>
                  <td className={pnl >= 0 ? "profit" : "loss"}>{money(pnl)}</td>
                  <td className={String(stock.day || "").startsWith("-") ? "loss" : "profit"}>{stock.day || "—"}</td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default Positions;
