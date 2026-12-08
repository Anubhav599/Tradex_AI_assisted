import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get("/allOrders")
      .then((response) => setOrders(response.data))
      .catch(() => setError("Could not load orders. Check that the backend is running."));
  }, []);

  return (
    <div className="orders">
      <div className="page-heading"><div><h2 className="title">Orders <span>({orders.length})</span></h2><p>Recent sample orders saved by the demo backend.</p></div></div>
      {error && <p className="data-error" role="alert">{error}</p>}
      {!error && orders.length === 0 ? (
        <div className="no-orders"><p>Loading sample orders…</p><Link to="/" className="btn">Back to dashboard</Link></div>
      ) : (
        <div className="order-table">
          <table>
            <thead><tr><th>Time</th><th>Instrument</th><th>Qty.</th><th>Price</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>{orders.map((order) => (
              <tr key={order._id}>
                <td>{order.createdAt ? new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : "Earlier"}</td>
                <td>{order.name}{order.isDemo && <small className="demo-data-tag">DEMO</small>}</td>
                <td>{order.qty}</td><td>{money(order.price)}</td><td>{order.mode}</td>
                <td><span className={`order-status ${String(order.status || "COMPLETE").toLowerCase()}`}>{order.status || "COMPLETE"}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
