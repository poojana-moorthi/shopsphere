Analytics Dashboard – MERN Stack

A full-stack analytics dashboard built using the MERN stack that provides real-time business insights such as revenue, orders, customer trends, and growth metrics. The application includes secure authentication, protected routes, live updates, and interactive data visualization.

Overview

This project is designed to help administrators monitor key performance indicators through a clean and responsive dashboard. It integrates a React frontend with a Node.js backend, MongoDB for data storage, and Socket.IO for real-time updates.

Features

Secure admin authentication using JWT

Protected routes for authorized access

Real-time dashboard updates using Socket.IO

Total revenue and order tracking

Monthly sales analytics

Revenue analysis by country and product

Top customer insights

Responsive and modern user interface

Technology Stack
Frontend

React (Vite)

React Router DOM

Axios

Chart.js and react-chartjs-2

Socket.IO Client

CountUp.js

CSS

Backend

Node.js

Express.js

MongoDB

Mongoose

JSON Web Tokens (JWT)

Socket.IO

Project Structure
Frontend/
│
├── components/
│   ├── Login.jsx
│   └── Dashboard.jsx
│
├── App.jsx
├── main.jsx
├── App.css
├── index.css
└── README.md


Backend/
│
├── models/
│   └── Order.js
│
├── routes/
│   ├── auth.js
│   └── analytics.js
│
├── server.js
└── package.json

Database Schema
Order Model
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
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);


This schema enables aggregation of revenue, monthly sales, product-wise analytics, and country-based insights.

Authentication Flow

Admin logs in using valid credentials

Backend generates a JWT token

Token is stored in localStorage

Protected routes validate the token

Unauthorized access redirects to the login page

API Endpoints
Authentication
POST /auth/login

Analytics
GET /analytics/total-revenue
GET /analytics/monthly-sales
GET /analytics/top-customers
GET /analytics/by-country
GET /analytics/by-product


All analytics endpoints require a valid JWT token in the Authorization header.

Real-Time Updates

The dashboard listens for Socket.IO events triggered when new orders are created. Upon receiving an update, the dashboard automatically refreshes analytics data without requiring a page reload.

Installation and Setup
Frontend
npm install
npm run dev


The frontend runs on:

http://localhost:5173

Backend
npm install
node server.js


The backend runs on:

http://localhost:3000

Learning Outcomes

Implementation of JWT-based authentication

Secure routing in React applications

MongoDB aggregation for analytics

Real-time communication using Socket.IO

Data visualization with Chart.js

End-to-end MERN stack integration

Future Improvements

Role-based access control

Date range filtering for analytics

Export reports in PDF or Excel format

Dark mode support

Advanced admin activity tracking

Author

Poojana M S
MERN Stack Developer