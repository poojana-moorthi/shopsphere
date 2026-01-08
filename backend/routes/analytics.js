const express = require("express");
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const router = express.Router();

// Total Revenue
router.get("/total-revenue", auth, admin, async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } }
    ]);

    res.json({ totalRevenue: result[0]?.totalRevenue || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Monthly Sales
router.get("/monthly-sales", auth, admin, async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
  $match: {
    status: "completed",
    createdAt: { $type: "date" },
    amount: { $type: "number" }
  }
},

      {
        $group: {
          _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Top 5 Customers
router.get("/top-customers", auth, admin, async (req, res) => {
  try {
    const topCustomers = await Order.aggregate([
      {
        $group: {
          _id: "$userId",              // ✅ correct field
          totalSpent: { $sum: "$amount" } // ✅ correct field
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 }
    ]);

    res.json(topCustomers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch top customers" });
  }
});

// Country-wise revenue
router.get("/by-country", auth, admin, async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$shippingAddress.country",
          totalRevenue: { $sum: "$amount" },
          orders: { $sum: 1 }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Product-wise revenue
router.get("/by-product", auth, admin, async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$product",
          totalRevenue: { $sum: "$amount" },
          orders: { $sum: 1 }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;

