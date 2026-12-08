const { Schema } = require("mongoose");

const OrdersSchema = new Schema({
  name: String,
  qty: Number,
  price: Number,
  mode: String,
  status: { type: String, default: "COMPLETE" },
  sampleId: { type: String, default: undefined },
  isDemo: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = { OrdersSchema };
