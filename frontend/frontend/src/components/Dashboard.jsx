import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import CountUp from "react-countup";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  FaRupeeSign,
  FaShoppingCart,
  FaCheckCircle,
  FaChartLine,
} from "react-icons/fa";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [monthlySales, setMonthlySales] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [completedOrders, setCompletedOrders] = useState(0);
  const [growthRate, setGrowthRate] = useState(0);
  const [bestMonth, setBestMonth] = useState("");
  const [countryStats, setCountryStats] = useState([]);
  const [productStats, setProductStats] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login"); // redirect if not logged in
    }
  }, [token, navigate]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const revenueRes = await axios.get(
        "http://localhost:3000/analytics/total-revenue",
        { headers }
      );
      setTotalRevenue(revenueRes.data.totalRevenue);

      const monthlyRes = await axios.get(
        "http://localhost:3000/analytics/monthly-sales",
        { headers }
      );
      setMonthlySales(monthlyRes.data);

      const customersRes = await axios.get(
        "http://localhost:3000/analytics/top-customers",
        { headers }
      );
      setTopCustomers(customersRes.data);

      const countryRes = await axios.get(
        "http://localhost:3000/analytics/by-country",
        { headers }
      );
      setCountryStats(countryRes.data);

      const productRes = await axios.get(
        "http://localhost:3000/analytics/by-product",
        { headers }
      );
      setProductStats(productRes.data);

      const orders = monthlyRes.data.reduce((sum, m) => sum + m.count, 0);
      setTotalOrders(orders);
      setCompletedOrders(orders);

      if (monthlyRes.data.length >= 2) {
        const last = monthlyRes.data[monthlyRes.data.length - 1].total;
        const prev = monthlyRes.data[monthlyRes.data.length - 2].total;
        const growth = prev === 0 ? 0 : ((last - prev) / prev) * 100;
        setGrowthRate(Number(growth.toFixed(2)));
      }

      if (monthlyRes.data.length > 0) {
        const best = monthlyRes.data.reduce((a, b) =>
          b.total > a.total ? b : a
        );
        setBestMonth(`${best._id.month}/${best._id.year}`);
      }
    } catch (err) {
      console.error("Analytics fetch failed", err);
    }
  }, [token]);

  useEffect(() => {
    fetchAnalytics();
    const socket = io("http://localhost:3000", { auth: { token } });
    socket.on("newOrder", fetchAnalytics);
    return () => socket.disconnect();
  }, [fetchAnalytics, token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const chartData = {
    labels: monthlySales.map((m) => `${m._id.month}/${m._id.year}`),
    datasets: [
      {
        label: "Monthly Sales",
        data: monthlySales.map((m) => m.total),
        backgroundColor: "rgba(255, 128, 171, 0.8)",
        borderRadius: 12,
      },
    ],
  };

  const countryChartData = {
    labels: countryStats.map((c) => c._id || "Unknown"),
    datasets: [
      {
        label: "Revenue by Country",
        data: countryStats.map((c) => c.totalRevenue),
        backgroundColor: "rgba(129, 212, 250, 0.8)",
        borderRadius: 12,
      },
    ],
  };

  const productChartData = {
    labels: productStats.map((p) => p._id || "Unknown"),
    datasets: [
      {
        label: "Revenue by Product",
        data: productStats.map((p) => p.totalRevenue),
        backgroundColor: "rgba(255, 213, 79, 0.8)",
        borderRadius: 12,
      },
    ],
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>
          📊 Analytics Dashboard
          <span className="live-badge">● Live</span>
        </h1>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="stats-grid">
        <div className="stat-card">
          <FaRupeeSign />
          <h4>Total Revenue</h4>
          <p>₹<CountUp end={totalRevenue} duration={2} /></p>
        </div>

        <div className="stat-card">
          <FaShoppingCart />
          <h4>Total Orders</h4>
          <p><CountUp end={totalOrders} duration={2} /></p>
        </div>

        <div className="stat-card">
          <FaCheckCircle />
          <h4>Completed Orders</h4>
          <p><CountUp end={completedOrders} duration={2} /></p>
        </div>

        <div className="stat-card">
          <FaChartLine />
          <h4>Growth Rate</h4>
          <p><CountUp end={growthRate} decimals={2} />%</p>
        </div>

        <div className="stat-card">
          🏆
          <h4>Best Month</h4>
          <p>{bestMonth}</p>
        </div>
      </div>

      {/* ANALYTICS GRID */}
      <div className="dashboard-grid">
        <div className="chart-card monthly-chart">
          <h3>📈 Monthly Sales</h3>
          <Bar data={chartData} />
        </div>

        <div className="list monthly">
          <h3>📅 Monthly Summary</h3>
          {monthlySales.map((m, i) => (
            <div className="list-item" key={i}>
              {m._id.month}/{m._id.year} – ₹{m.total}
            </div>
          ))}
        </div>

        <div className="list customers">
          <h3>👥 Top Customers</h3>
          {topCustomers.map((c, i) => (
            <div className="list-item" key={i}>
              👤 {c._id} – ₹{c.totalSpent}
            </div>
          ))}
        </div>

        <div className="list insights">
          <h3>💡 Insights</h3>
          <div className="list-item">📈 Growth: {growthRate}%</div>
          <div className="list-item">🏆 Best Month: {bestMonth}</div>
          <div className="list-item">🛒 Orders: {totalOrders}</div>
        </div>

        <div className="chart-card">
          <h3>🌍 Revenue by Country</h3>
          <Bar data={countryChartData} />
        </div>

        <div className="chart-card">
          <h3>🛍️ Revenue by Product</h3>
          <Bar data={productChartData} />
        </div>
      </div>
    </div>
  );
}
