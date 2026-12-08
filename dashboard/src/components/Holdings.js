import React, { useEffect, useState } from "react";
import axios from "axios";
import { VerticalGraph } from "./VerticalGraph";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get("/allHoldings")
      .then((response) => setAllHoldings(response.data))
      .catch(() => setError("Could not load holdings. Check that the backend is running."));
  }, []);

  const invested = allHoldings.reduce((sum, stock) => sum + Number(stock.avg || 0) * Number(stock.qty || 0), 0);
  const currentValue = allHoldings.reduce((sum, stock) => sum + Number(stock.price || 0) * Number(stock.qty || 0), 0);
  const profitLoss = currentValue - invested;
  const labels = allHoldings.map((stock) => stock.name);
  const data = {
    labels,
    datasets: [{
      label: "Sample market price",
      data: allHoldings.map((stock) => stock.price),
      backgroundColor: "rgba(37, 99, 235, 0.55)",
    }],
  };

  return (
    <>
      <div className="page-heading"><div><h2 className="title">Holdings <span>({allHoldings.length})</span></h2><p>Long-term positions in your demo portfolio.</p></div></div>
      {error && <p className="data-error" role="alert">{error}</p>}
      {!error && allHoldings.length === 0 ? <p className="empty-data">Loading sample holdings…</p> : (
        <>
          <div className="order-table">
            <table>
              <thead><tr><th>Instrument</th><th>Qty.</th><th>Avg. cost</th><th>LTP</th><th>Cur. val</th><th>P&amp;L</th><th>Net chg.</th><th>Day chg.</th></tr></thead>
              <tbody>{allHoldings.map((stock) => {
                const qty = Number(stock.qty || 0);
                const avg = Number(stock.avg || 0);
                const price = Number(stock.price || 0);
                const value = price * qty;
                const pnl = value - avg * qty;
                return (
                  <tr key={stock._id || stock.name}>
                    <td>{stock.name}{stock.isDemo && <small className="demo-data-tag">DEMO</small>}</td>
                    <td>{qty}</td><td>{money(avg)}</td><td>{money(price)}</td><td>{money(value)}</td>
                    <td className={pnl >= 0 ? "profit" : "loss"}>{money(pnl)}</td>
                    <td className={pnl >= 0 ? "profit" : "loss"}>{stock.net || "—"}</td>
                    <td className={String(stock.day || "").startsWith("-") ? "loss" : "profit"}>{stock.day || "—"}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>

          <div className="holdings-totals">
            <div><span>Total investment</span><strong>{money(invested)}</strong></div>
            <div><span>Current value</span><strong>{money(currentValue)}</strong></div>
            <div><span>Profit &amp; loss</span><strong className={profitLoss >= 0 ? "profit" : "loss"}>{money(profitLoss)}</strong></div>
          </div>
          <VerticalGraph data={data} />
        </>
      )}
    </>
  );
};

export default Holdings;
