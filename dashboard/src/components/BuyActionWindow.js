import React, { useContext, useState } from "react";
import axios from "axios";

import GeneralContext from "./GeneralContext";

import "./BuyActionWindow.css";

const BuyActionWindow = ({ uid, price }) => {
  const generalContext = useContext(GeneralContext);
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(price);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleBuyClick = async () => {
    setErrorMessage("");
    setIsSaving(true);
    try {
      await axios.post("/newOrder", {
        name: uid,
        qty: stockQuantity,
        price: stockPrice,
        mode: "BUY",
      });
      generalContext.closeBuyWindow();
    } catch (error) {
      setErrorMessage(error.response?.data?.error || "Could not save the order. Check that the backend is running.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelClick = () => {
    generalContext.closeBuyWindow();
  };

  return (
    <div className="container" id="buy-window" draggable="true">
      <div className="regular-order">
        <div className="buy-window-title"><strong>Buy {uid}</strong><button type="button" aria-label="Close order window" onClick={handleCancelClick}>×</button></div>
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              onChange={(e) => setStockQuantity(e.target.value)}
              value={stockQuantity}
            />
          </fieldset>
          <fieldset>
            <legend>Price</legend>
            <input
              type="number"
              name="price"
              id="price"
              step="0.05"
              onChange={(e) => setStockPrice(e.target.value)}
              value={stockPrice}
            />
          </fieldset>
        </div>
      </div>

      <div className="buttons">
        <span>Estimated total ₹{(Number(stockQuantity) * Number(stockPrice)).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <div>
          <button type="button" className="btn btn-blue" onClick={handleBuyClick} disabled={isSaving}>{isSaving ? "Saving…" : "Place demo order"}</button>
          <button type="button" className="btn btn-grey" onClick={handleCancelClick}>Cancel</button>
        </div>
      </div>
      {errorMessage && <p role="alert" className="buy-error">{errorMessage}</p>}
    </div>
  );
};

export default BuyActionWindow;
