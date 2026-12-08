require("dotenv").config();
const mongoose = require("mongoose");
const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");

const holdings = [
  { name: "BHARTIARTL", qty: 6, avg: 1538.2, price: 1642.1, net: "+6.75%", day: "+1.08%" },
  { name: "HDFCBANK", qty: 8, avg: 1465, price: 1522.35, net: "+3.91%", day: "+0.11%" },
  { name: "HINDUNILVR", qty: 2, avg: 2287, price: 2417.4, net: "+5.70%", day: "+0.21%" },
  { name: "ITC", qty: 30, avg: 197.2, price: 207.9, net: "+5.43%", day: "+0.80%" },
  { name: "KPITTECH", qty: 10, avg: 244.1, price: 266.45, net: "+9.15%", day: "+3.54%" },
  { name: "M&M", qty: 3, avg: 2840, price: 2798.8, net: "-1.45%", day: "-0.01%" },
  { name: "RELIANCE", qty: 4, avg: 1410, price: 1458.2, net: "+3.42%", day: "+0.62%" },
  { name: "SBIN", qty: 15, avg: 745, price: 782.4, net: "+5.02%", day: "+0.73%" },
  { name: "TATAPOWER", qty: 25, avg: 110.5, price: 124.15, net: "+12.35%", day: "+0.48%" },
  { name: "WIPRO", qty: 20, avg: 552, price: 577.75, net: "+4.66%", day: "+0.32%" },
  { name: "ICICIBANK", qty: 8, avg: 1048, price: 1084.6, net: "+3.49%", day: "+0.84%" },
  { name: "LT", qty: 2, avg: 3380, price: 3528.7, net: "+4.40%", day: "+0.54%" },
  { name: "AXISBANK", qty: 6, avg: 1140, price: 1128.6, net: "-1.00%", day: "-0.18%" },
  { name: "MARUTI", qty: 1, avg: 12130, price: 12480, net: "+2.89%", day: "+0.35%" },
  { name: "SUNPHARMA", qty: 5, avg: 1690, price: 1742.3, net: "+3.09%", day: "+0.91%" },
  { name: "TATASTEEL", qty: 40, avg: 149.4, price: 154.8, net: "+3.61%", day: "+0.33%" },
  { name: "BAJFINANCE", qty: 1, avg: 7100, price: 6842.5, net: "-3.63%", day: "-0.42%" },
  { name: "NTPC", qty: 30, avg: 340, price: 362.15, net: "+6.51%", day: "+1.32%" },
  { name: "ONGC", qty: 12, avg: 282, price: 276.4, net: "-1.99%", day: "-0.09%" },
  { name: "IRCTC", qty: 5, avg: 780, price: 812.5, net: "+4.17%", day: "+0.39%" },
];

const positions = [
  { product: "MIS", name: "POWERGRID", qty: 20, avg: 312, price: 318.75, net: "+2.16%", day: "+0.22%" },
  { product: "MIS", name: "ADANIPORTS", qty: -4, avg: 1438, price: 1422.6, net: "+1.07%", day: "-0.57%" },
  { product: "CNC", name: "TATAMOTORS", qty: 5, avg: 956, price: 984.3, net: "+2.96%", day: "+1.42%" },
  { product: "MIS", name: "WIPRO", qty: -10, avg: 584, price: 577.75, net: "+1.07%", day: "+0.32%" },
  { product: "CNC", name: "TRENT", qty: 1, avg: 6150, price: 6284.5, net: "+2.19%", day: "+1.36%" },
  { product: "MIS", name: "NTPC", qty: -12, avg: 370, price: 362.15, net: "+2.12%", day: "+1.32%" },
  { product: "CNC", name: "BEL", qty: 40, avg: 270, price: 284.75, net: "+5.46%", day: "+0.92%" },
  { product: "CNC", name: "CIPLA", qty: 4, avg: 1503, price: 1482.55, net: "-1.36%", day: "+0.52%" },
];

const orderExamples = [
  ["RELIANCE", 2, 1458.2, "BUY", "COMPLETE"], ["INFY", 4, 1555.45, "SELL", "COMPLETE"],
  ["HDFCBANK", 3, 1522.35, "BUY", "COMPLETE"], ["TCS", 1, 3194.8, "BUY", "COMPLETE"],
  ["ITC", 10, 207.9, "BUY", "COMPLETE"], ["SBIN", 5, 782.4, "SELL", "COMPLETE"],
  ["BHARTIARTL", 2, 1642.1, "BUY", "COMPLETE"], ["LT", 1, 3528.7, "BUY", "COMPLETE"],
  ["TATAMOTORS", 3, 984.3, "SELL", "COMPLETE"], ["SUNPHARMA", 2, 1742.3, "BUY", "COMPLETE"],
  ["WIPRO", 5, 577.75, "BUY", "OPEN"], ["MARUTI", 1, 12480, "BUY", "COMPLETE"],
  ["AXISBANK", 2, 1128.6, "SELL", "COMPLETE"], ["NTPC", 8, 362.15, "BUY", "COMPLETE"],
  ["TATASTEEL", 12, 154.8, "SELL", "COMPLETE"],
];

async function insertIfMissing(Model, query, document) {
  const result = await Model.updateOne(query, { $setOnInsert: document }, { upsert: true });
  return result.upsertedCount === 1;
}

async function seedDemoData() {
  if (!process.env.MONGO_URL) throw new Error("MONGO_URL is missing from backend/.env");
  await mongoose.connect(process.env.MONGO_URL);

  let holdingsAdded = 0;
  for (const holding of holdings) {
    if (await insertIfMissing(HoldingsModel, { name: holding.name }, { ...holding, isDemo: true })) holdingsAdded += 1;
  }

  let positionsAdded = 0;
  for (const position of positions) {
    if (await insertIfMissing(PositionsModel, { name: position.name }, { ...position, isDemo: true })) positionsAdded += 1;
  }

  let ordersAdded = 0;
  for (const [index, [name, qty, price, mode, status]] of orderExamples.entries()) {
    const sampleId = `tradex-demo-${index + 1}`;
    const createdAt = new Date(Date.now() - index * 38 * 60_000);
    const result = await OrdersModel.updateOne(
      { sampleId },
      { $setOnInsert: { sampleId, name, qty, price, mode, status, isDemo: true, createdAt } },
      { upsert: true },
    );
    if (result.upsertedCount === 1) ordersAdded += 1;
  }

  console.log(`Added ${holdingsAdded} sample holdings, ${positionsAdded} sample positions, and ${ordersAdded} sample orders.`);
  console.log("Existing holdings and positions were left unchanged; demo records are safe to seed again.");
  await mongoose.disconnect();
}

seedDemoData().catch(async (error) => {
  console.error("Could not seed demo portfolio:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
