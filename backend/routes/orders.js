const express = require("express");
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();

// Insert new order (REAL-TIME trigger)
router.post("/", auth, admin, async (req, res) => {
  const io = req.app.get("io");

  const order = new Order(req.body);
  await order.save();

  // Emit real-time event
  io.emit("newOrder", order);

  res.json({ message: "Order created", order });
});

// insertMany
router.post("/bulk", auth, admin, async (req, res) => {
  const orders = await Order.insertMany(req.body);
  res.json(orders);
});

// find
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({});
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// updateMany
router.put("/update", auth, admin, async (req, res) => {
  const result = await Order.updateMany(
    { status: "pending" },
    { status: "completed" }
  );
  res.json(result);
});

// deleteMany
router.delete("/delete", auth, admin, async (req, res) => {
  const result = await Order.deleteMany({ status: "cancelled" });
  res.json(result);
});

module.exports = router;
