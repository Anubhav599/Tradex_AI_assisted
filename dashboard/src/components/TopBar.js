import React, { useEffect, useState } from "react";

import Menu from "./Menu";

const TopBar = () => {
  const [indexValues, setIndexValues] = useState({ nifty: 24853.4, sensex: 81337.82, change: 0.42 });

  useEffect(() => {
    const interval = window.setInterval(() => {
      const movement = (Math.random() - 0.48) * 12;
      setIndexValues((current) => ({
        nifty: current.nifty + movement,
        sensex: current.sensex + movement * 3.15,
        change: current.change + movement / 220,
      }));
    }, 2200);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="topbar-container">
      <div className="indices-container">
        <div className="nifty">
          <p className="index">NIFTY 50</p>
          <p className="index-points">{indexValues.nifty.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className={`percent ${indexValues.change < 0 ? "down" : "up"}`}>{indexValues.change >= 0 ? "+" : ""}{indexValues.change.toFixed(2)}%</p>
        </div>
        <div className="sensex">
          <p className="index">SENSEX</p>
          <p className="index-points">{indexValues.sensex.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className={`percent ${indexValues.change < 0 ? "down" : "up"}`}>{indexValues.change >= 0 ? "+" : ""}{(indexValues.change * 0.86).toFixed(2)}%</p>
        </div>
      </div>

      <Menu />
    </div>
  );
};

export default TopBar;
