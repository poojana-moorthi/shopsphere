const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

// Login
router.post("/login", async (req, res) => {
  console.log("LOGIN BODY:", req.body);

  const { username, password } = req.body;

  const user = await User.findOne({ username });
  console.log("USER FOUND:", user);

  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  console.log("PASSWORD MATCH:", isMatch);

  if (!isMatch) {
    return res.status(401).json({ message: "Invalid password" });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ token });
});


// TEMP: create admin user
router.get("/create-admin", async (req, res) => {
  await User.deleteMany({}); // wipe users (TEMP)

  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = new User({
    username: "admin",
    password: hashedPassword,
    role: "admin",
  });

  await admin.save();
  res.json({ message: "Fresh admin created", username: "admin", password: "admin123" });
});


module.exports = router;
