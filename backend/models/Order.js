const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: String,
    product: String,
    amount: Number,
    status: String,
    shippingAddress: {
      city: String,
      state: String,
      country: String
    }
  },
  { timestamps: true } // 👈 VERY IMPORTANT
);

module.exports = mongoose.model("Order", orderSchema);
