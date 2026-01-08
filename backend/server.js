const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

app.use(cors());
app.use(express.json());

// Make io accessible in routes
app.set("io", io);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// Routes
app.use("/auth", require("./routes/auth"));
app.use("/orders", require("./routes/orders"));
app.use("/analytics", require("./routes/analytics"));

io.on("connection", socket => {
  console.log("Client connected:", socket.id);
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
