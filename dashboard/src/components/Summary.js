import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Bar, Doughnut, Line, Pie } from "react-chartjs-2";
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const Summary = () => {
  const [portfolio, setPortfolio] = useState({ holdings: [], positions: [], orders: [] });

  useEffect(() => {
    Promise.all([axios.get("/allHoldings"), axios.get("/allPositions"), axios.get("/allOrders")])
      .then(([holdings, positions, orders]) => setPortfolio({ holdings: holdings.data, positions: positions.data, orders: orders.data }))
      .catch(() => {});
  }, []);

  const invested = portfolio.holdings.reduce((total, item) => total + Number(item.avg || 0) * Number(item.qty || 0), 0);
  const currentValue = portfolio.holdings.reduce((total, item) => total + Number(item.price || 0) * Number(item.qty || 0), 0);
  const profitLoss = currentValue - invested;
  const profitClass = profitLoss >= 0 ? "profit" : "loss";
  const sortedHoldings = [...portfolio.holdings].sort((a, b) => Number(b.price || 0) * Number(b.qty || 0) - Number(a.price || 0) * Number(a.qty || 0));
  const largestHolding = sortedHoldings[0];
  const bestHolding = [...portfolio.holdings].sort((a, b) => (Number(b.price || 0) - Number(b.avg || 0)) * Number(b.qty || 0) - (Number(a.price || 0) - Number(a.avg || 0)) * Number(a.qty || 0))[0];
  const chartColors = ["#f97316", "#2563eb", "#10b981", "#8b5cf6", "#eab308", "#ef4444", "#06b6d4"];
  const topAllocations = sortedHoldings.slice(0, 5);
  const otherValue = sortedHoldings.slice(5).reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  if (otherValue > 0) topAllocations.push({ name: "Other holdings", price: otherValue, qty: 1 });
  const allocationData = { labels: topAllocations.map((item) => item.name), datasets: [{ data: topAllocations.map((item) => item === topAllocations[topAllocations.length - 1] && item.name === "Other holdings" ? Number(item.price) : Number(item.price || 0) * Number(item.qty || 0)), backgroundColor: chartColors, borderWidth: 0, hoverOffset: 6 }] };
  const modeCounts = ["BUY", "SELL"].map((mode) => portfolio.orders.filter((order) => String(order.mode).toUpperCase() === mode).length);
  const orderModeData = { labels: ["Buy", "Sell"], datasets: [{ data: modeCounts, backgroundColor: ["#16a36a", "#ef5b51"], borderWidth: 0, hoverOffset: 6 }] };
  const pnlValues = portfolio.holdings.map((item) => (Number(item.price || 0) - Number(item.avg || 0)) * Number(item.qty || 0));
  const buckets = ["Below ₹0", "₹0–2k", "₹2–5k", "₹5–10k", "Above ₹10k"];
  const bucketCounts = [pnlValues.filter((v) => v < 0).length, pnlValues.filter((v) => v >= 0 && v < 2000).length, pnlValues.filter((v) => v >= 2000 && v < 5000).length, pnlValues.filter((v) => v >= 5000 && v < 10000).length, pnlValues.filter((v) => v >= 10000).length];
  const sampleTrend = { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Today"], datasets: [{ label: "Illustrative portfolio value", data: [0.92, 0.96, 0.94, 1.02, 1.06, 1.04].map((factor) => currentValue * factor), borderColor: "#f97316", backgroundColor: "rgba(249, 115, 22, .12)", fill: true, tension: .38, pointRadius: 3, pointBackgroundColor: "#f97316" }] };
  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: true } }, scales: { x: { grid: { display: false }, ticks: { color: "#778397", font: { size: 10 } } }, y: { grid: { color: "#edf0f4" }, ticks: { color: "#778397", font: { size: 10 }, maxTicksLimit: 5 } } } };

  return (
    <div className="summary-page">
      <div className="username">
        <h2>Portfolio overview</h2>
        <p>Here’s a snapshot of your TradeX demo account.</p>
        <hr className="divider" />
      </div>

      <section className="section summary-card">
        <div className="summary-section-title"><h3>Holdings <span>{portfolio.holdings.length}</span></h3><Link to="/holdings">View holdings →</Link></div>
        <div className="summary-metrics">
          <div><span>Current value</span><strong>{money(currentValue)}</strong></div>
          <div><span>Invested</span><strong>{money(invested)}</strong></div>
          <div><span>Unrealised P&amp;L</span><strong className={profitClass}>{money(profitLoss)}{invested ? ` (${((profitLoss / invested) * 100).toFixed(2)}%)` : ""}</strong></div>
        </div>
      </section>

      <section className="section summary-card">
        <div className="summary-section-title"><h3>Positions <span>{portfolio.positions.length}</span></h3><Link to="/positions">View positions →</Link></div>
        <p className="summary-detail">Open demo positions across CNC and intraday products.</p>
      </section>

      <section className="section summary-card">
        <div className="summary-section-title"><h3>Orders <span>{portfolio.orders.length}</span></h3><Link to="/orders">View orders →</Link></div>
        <p className="summary-detail">Recent demo orders are saved to the backend.</p>
      </section>

      <section className="summary-highlights" aria-label="Portfolio highlights">
        <article><span>Largest holding</span><strong>{largestHolding?.name || "—"}</strong><small>{largestHolding ? money(Number(largestHolding.price || 0) * Number(largestHolding.qty || 0)) : "Add holdings to see insights"}</small></article>
        <article><span>Top P&amp;L contributor</span><strong>{bestHolding?.name || "—"}</strong><small className={bestHolding && Number(bestHolding.price) >= Number(bestHolding.avg) ? "profit" : "loss"}>{bestHolding ? money((Number(bestHolding.price || 0) - Number(bestHolding.avg || 0)) * Number(bestHolding.qty || 0)) : "No holdings yet"}</small></article>
        <article><span>Order activity</span><strong>{portfolio.orders.length} orders</strong><small>{modeCounts[0]} buys · {modeCounts[1]} sells</small></article>
        <article><span>Portfolio breadth</span><strong>{portfolio.holdings.length} holdings</strong><small>{portfolio.positions.length} open positions</small></article>
      </section>

      <section className="summary-charts" aria-label="Portfolio charts">
        <article className="summary-chart-card chart-wide"><div className="chart-card-heading"><div><h3>Portfolio trend</h3><p>Illustrative sample movement · 6 sessions</p></div><span>SIMULATED</span></div><div className="chart-canvas"><Line data={sampleTrend} options={chartOptions} /></div></article>
        <article className="summary-chart-card"><div className="chart-card-heading"><div><h3>Holdings mix</h3><p>Allocation by current value</p></div></div><div className="chart-canvas chart-donut"><Doughnut data={allocationData} options={{ ...chartOptions, cutout: "64%", plugins: { ...chartOptions.plugins, legend: { display: true, position: "bottom", labels: { boxWidth: 8, usePointStyle: true, color: "#667085", padding: 12, font: { size: 10 } } } } }} /></div></article>
        <article className="summary-chart-card"><div className="chart-card-heading"><div><h3>Order mix</h3><p>Buys compared with sells</p></div></div><div className="chart-canvas chart-donut"><Pie data={orderModeData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: true, position: "bottom", labels: { boxWidth: 8, usePointStyle: true, color: "#667085", padding: 16, font: { size: 10 } } } } }} /></div></article>
        <article className="summary-chart-card chart-wide"><div className="chart-card-heading"><div><h3>Holdings P&amp;L distribution</h3><p>Count of holdings across P&amp;L ranges</p></div></div><div className="chart-canvas"><Bar data={{ labels: buckets, datasets: [{ label: "Holdings", data: bucketCounts, backgroundColor: ["#ef5b51", "#fb923c", "#fbbf24", "#34b27b", "#16885d"], borderRadius: 5, maxBarThickness: 42 }] }} options={chartOptions} /></div></article>
      </section>
    </div>
  );
};

export default Summary;
