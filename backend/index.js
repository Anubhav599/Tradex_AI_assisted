require("dotenv").config();

// Load GEMINI_API_KEY from backend/.env when the API process starts.

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const { HoldingsModel } = require("./model/HoldingsModel");

const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;
const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const supportChatRequests = new Map();

const app = express();

app.use(cors());
app.use(bodyParser.json({ limit: "32kb" }));

app.get("/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.get("/api/support/status", (req, res) => {
  res.json({ configured: Boolean(geminiApiKey), provider: "Gemini" });
});

app.post("/api/support/chat", async (req, res) => {
  if (!geminiApiKey) {
    return res.status(503).json({ error: "Gemini support is not configured yet." });
  }

  const now = Date.now();
  const clientKey = req.ip || "local-client";
  const previousRequests = (supportChatRequests.get(clientKey) || []).filter((time) => now - time < 60_000);
  if (previousRequests.length >= 12) {
    return res.status(429).json({ error: "You’ve sent a lot of questions. Please try again in a minute." });
  }
  previousRequests.push(now);
  supportChatRequests.set(clientKey, previousRequests);

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 16) {
    return res.status(400).json({ error: "Send up to 16 recent chat messages." });
  }

  const contents = [];
  for (const message of messages) {
    if (!["user", "model"].includes(message?.role) || typeof message.text !== "string" || !message.text.trim() || message.text.length > 1600) {
      return res.status(400).json({ error: "Each chat message must be text under 1,600 characters." });
    }
    contents.push({ role: message.role, parts: [{ text: message.text.trim() }] });
  }
  if (contents.at(-1)?.role !== "user") {
    return res.status(400).json({ error: "End the chat turn with your question." });
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": geminiApiKey },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "You are TradeX's friendly support assistant for a portfolio demo. Help explain the website, its dashboard, orders, and the simulated watchlist. TradeX is a demo: its displayed prices are simulated and orders are saved only as demo records, never sent to a broker. Do not claim to provide live prices or execute trades. Do not give personalized investment, tax, or legal advice; for those questions, explain your limits and suggest consulting a qualified professional. Never ask for passwords, API keys, or private account information. Keep answers clear, concise, and practical." }],
        },
        contents,
        generationConfig: { temperature: 0.35, maxOutputTokens: 700 },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json();
    if (!response.ok) {
      console.error(`Gemini request failed with HTTP ${response.status}.`);
      return res.status(502).json({ error: "Gemini is temporarily unavailable. Please try again shortly." });
    }
    const reply = result.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
    if (!reply) {
      return res.status(502).json({ error: "Gemini didn’t return a text reply. Please try again." });
    }
    return res.json({ reply });
  } catch (error) {
    console.error("Gemini request could not be completed:", error.name || "network error");
    return res.status(502).json({ error: "Couldn’t connect to Gemini. Please try again shortly." });
  }
});

// app.get("/addHoldings", async (req, res) => {
//   let tempHoldings = [
//     {
//       name: "BHARTIARTL",
//       qty: 2,
//       avg: 538.05,
//       price: 541.15,
//       net: "+0.58%",
//       day: "+2.99%",
//     },
//     {
//       name: "HDFCBANK",
//       qty: 2,
//       avg: 1383.4,
//       price: 1522.35,
//       net: "+10.04%",
//       day: "+0.11%",
//     },
//     {
//       name: "HINDUNILVR",
//       qty: 1,
//       avg: 2335.85,
//       price: 2417.4,
//       net: "+3.49%",
//       day: "+0.21%",
//     },
//     {
//       name: "INFY",
//       qty: 1,
//       avg: 1350.5,
//       price: 1555.45,
//       net: "+15.18%",
//       day: "-1.60%",
//       isLoss: true,
//     },
//     {
//       name: "ITC",
//       qty: 5,
//       avg: 202.0,
//       price: 207.9,
//       net: "+2.92%",
//       day: "+0.80%",
//     },
//     {
//       name: "KPITTECH",
//       qty: 5,
//       avg: 250.3,
//       price: 266.45,
//       net: "+6.45%",
//       day: "+3.54%",
//     },
//     {
//       name: "M&M",
//       qty: 2,
//       avg: 809.9,
//       price: 779.8,
//       net: "-3.72%",
//       day: "-0.01%",
//       isLoss: true,
//     },
//     {
//       name: "RELIANCE",
//       qty: 1,
//       avg: 2193.7,
//       price: 2112.4,
//       net: "-3.71%",
//       day: "+1.44%",
//     },
//     {
//       name: "SBIN",
//       qty: 4,
//       avg: 324.35,
//       price: 430.2,
//       net: "+32.63%",
//       day: "-0.34%",
//       isLoss: true,
//     },
//     {
//       name: "SGBMAY29",
//       qty: 2,
//       avg: 4727.0,
//       price: 4719.0,
//       net: "-0.17%",
//       day: "+0.15%",
//     },
//     {
//       name: "TATAPOWER",
//       qty: 5,
//       avg: 104.2,
//       price: 124.15,
//       net: "+19.15%",
//       day: "-0.24%",
//       isLoss: true,
//     },
//     {
//       name: "TCS",
//       qty: 1,
//       avg: 3041.7,
//       price: 3194.8,
//       net: "+5.03%",
//       day: "-0.25%",
//       isLoss: true,
//     },
//     {
//       name: "WIPRO",
//       qty: 4,
//       avg: 489.3,
//       price: 577.75,
//       net: "+18.08%",
//       day: "+0.32%",
//     },
//   ];

//   tempHoldings.forEach((item) => {
//     let newHolding = new HoldingsModel({
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.day,
//       day: item.day,
//     });

//     newHolding.save();
//   });
//   res.send("Done!");
// });

// app.get("/addPositions", async (req, res) => {
//   let tempPositions = [
//     {
//       product: "CNC",
//       name: "EVEREADY",
//       qty: 2,
//       avg: 316.27,
//       price: 312.35,
//       net: "+0.58%",
//       day: "-1.24%",
//       isLoss: true,
//     },
//     {
//       product: "CNC",
//       name: "JUBLFOOD",
//       qty: 1,
//       avg: 3124.75,
//       price: 3082.65,
//       net: "+10.04%",
//       day: "-1.35%",
//       isLoss: true,
//     },
//   ];

//   tempPositions.forEach((item) => {
//     let newPosition = new PositionsModel({
//       product: item.product,
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.net,
//       day: item.day,
//       isLoss: item.isLoss,
//     });

//     newPosition.save();
//   });
//   res.send("Done!");
// });

app.get("/allHoldings", async (req, res, next) => {
  try {
    const allHoldings = await HoldingsModel.find({});
    res.json(allHoldings);
  } catch (error) {
    next(error);
  }
});

app.get("/allPositions", async (req, res, next) => {
  try {
    const allPositions = await PositionsModel.find({});
    res.json(allPositions);
  } catch (error) {
    next(error);
  }
});

app.get("/allOrders", async (req, res, next) => {
  try {
    res.json(await OrdersModel.find({}).sort({ createdAt: -1, _id: -1 }));
  } catch (error) {
    next(error);
  }
});

app.post("/newOrder", async (req, res, next) => {
  try {
    const { name, qty, price, mode } = req.body;
    if (!name || !Number.isFinite(Number(qty)) || Number(qty) <= 0 || !Number.isFinite(Number(price)) || Number(price) < 0 || !["BUY", "SELL"].includes(mode)) {
      return res.status(400).json({ error: "Provide a stock name, positive quantity, valid price, and BUY or SELL mode." });
    }

    const newOrder = await OrdersModel.create({ name, qty, price, mode, isDemo: true });
    res.status(201).json({ message: "Order saved", order: newOrder });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "The request could not be completed." });
});

async function start() {
  if (!uri) {
    throw new Error("MONGO_URL is missing. Add it to backend/.env.");
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}

start().catch((error) => {
  console.error("Backend startup failed:", error.message);
  process.exit(1);
});
