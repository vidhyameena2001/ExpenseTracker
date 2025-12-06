// src/components/Dashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import IncomeExpense from "./IncomeExpense";
import Reports from "./Reports";
import Categories from "./Category";
import Budget from "./Budget";
import {
  Home, ArrowUpRight, PieChart, List, LogOut, Wallet, DollarSign, TrendingDown
} from "lucide-react";
import { PieChart as RePie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

const API_URL = "http://127.0.0.1:8000";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount || 0);
};

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4", "#f97316"];

export default function Dashboard() {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [loading, setLoading] = useState(true);

  // Current month data
  const [summary, setSummary] = useState({});
  const [categories, setCategories] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const username = user.username || "User";
  const token = localStorage.getItem("access_token");
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  // Fetch only current month
  const fetchCurrentMonthData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const params = `?year=${year}&month=${month}`;

      const [summaryRes, categoriesRes] = await Promise.all([
        axios.get(`${API_URL}/api/budget-summary/${params}`, headers),
        axios.get(`${API_URL}/api/categories-with-budget/${params}`, headers),
      ]);

      setSummary(summaryRes.data);
      setCategories(categoriesRes.data.categories || []);
    } catch (err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
      return;
    }
    if (activeItem === "Dashboard") {
      fetchCurrentMonthData();
    }
  }, [activeItem, token]);

  const totalIncome = summary.total_income_this_month || 0;
  const totalExpense = categories.reduce((sum, c) => sum + (c.spent || 0), 0);
  const savings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0;

  const currentMonthName = new Date().toLocaleString('default', { month: 'long' });
  const currentYear = new Date().getFullYear();

  const pieData = [
    { name: "Income", value: totalIncome, fill: "#10b981" },
    { name: "Expense", value: totalExpense, fill: "#ef4444" }
  ];

  const barData = categories
    .sort((a, b) => (b.spent || 0) - (a.spent || 0))
    .slice(0, 6)
    .map((c, i) => ({
      name: c.name,
      spent: c.spent || 0,
      fill: COLORS[i % COLORS.length]
    }));

  // FULL PAGE LAYOUT — Only ONE page shows at a time
  return (
    <div style={{
      height: "100dvh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      display: "flex",
      margin: 0,
      padding: 0,
      overflow: "hidden",
      fontFamily: "'Inter', sans-serif"
    }}>
      {/* Sidebar */}
      <div style={{
        width: "280px",
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(15px)",
        boxShadow: "8px 0 30px rgba(0,0,0,0.2)",
        padding: "40px 24px",
        display: "flex",
        flexDirection: "column"
      }}>
        <h2 style={{
          fontSize: "28px",
          fontWeight: "800",
          background: "linear-gradient(135deg, #667eea, #764ba2)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          textAlign: "center",
          marginBottom: "50px"
        }}>
          Expense Tracker
        </h2>

        <div style={{ flex: 1 }}>
          {[
            { icon: Home, label: "Dashboard" },
            { icon: ArrowUpRight, label: "Income & Expense" },
            { icon: Wallet, label: "Budget" },
            { icon: List, label: "Categories" },
            { icon: PieChart, label: "Reports & Charts" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                onClick={() => setActiveItem(item.label)}
                style={{
                  padding: "16px 20px",
                  margin: "10px 0",
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  cursor: "pointer",
                  background: activeItem === item.label ? "linear-gradient(135deg, #667eea, #764ba2)" : "transparent",
                  color: activeItem === item.label ? "white" : "#444",
                  fontWeight: "600",
                  boxShadow: activeItem === item.label ? "0 10px 25px rgba(102,126,234,0.4)" : "none",
                  transition: "all 0.3s"
                }}
              >
                <Icon size={24} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>

        <div
          onClick={() => { localStorage.clear(); window.location.href = "/login"; }}
          style={{
            padding: "16px 20px",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            cursor: "pointer",
            color: "#ef4444",
            fontWeight: "600"
          }}
        >
          <LogOut size={24} />
          <span>Logout</span>
        </div>
      </div>

      {/* MAIN CONTENT — Only ONE page at a time */}
      <div style={{ flex: 1, overflow: "auto", background: "rgba(102,126,234,0.4)" }}>
        {/* DASHBOARD PAGE */}
        {activeItem === "Dashboard" && (
          <div style={{ padding: "40px", color: "#1e293b" }}>
            <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
              <h1 style={{ fontSize: "42px", fontWeight: "900", marginBottom: "8px", color: "white" }}>
                Welcome back, {username}!
              </h1>
              <p style={{ fontSize: "20px", opacity: 0.9, marginBottom: "40px", color: "#55494aff" }}>
                Here's your financial summary for <strong>{currentMonthName} {currentYear}</strong>
              </p>

              {loading ? (
                <div style={{ textAlign: "center", padding: "100px", fontSize: "22px", color: "#8b5cf6" }}>
                  Loading...
                </div>
              ) : (
                <>
                  {/* Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "28px", marginBottom: "50px" }}>
                    <div style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(12px)", borderRadius: "24px", padding: "32px", boxShadow: "0 15px 35px rgba(0,0,0,0.2)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                        <DollarSign size={28} color="white" />
                        <div style={{ fontSize: "18px", opacity: 0.9, color: "white" }}>Total Income</div>
                      </div>
                      <div style={{ fontSize: "38px", fontWeight: "800", color: "#571e1eff" }}>
                        {formatCurrency(totalIncome)}
                      </div>
                      <div style={{ marginTop: "12px", fontSize: "15px", opacity: 0.8, color: "white" }}>
                        {savingsRate}% savings rate
                      </div>
                    </div>

                    <div style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(12px)", borderRadius: "24px", padding: "32px", boxShadow: "0 15px 35px rgba(0,0,0,0.2)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                        <TrendingDown size={28} color="white" />
                        <div style={{ fontSize: "18px", opacity: 0.9, color: "white" }}>Total Expense</div>
                      </div>
                      <div style={{ fontSize: "38px", fontWeight: "800", color: "#392130ff" }}>
                        {formatCurrency(totalExpense)}
                      </div>
                    </div>

                    <div style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(12px)", borderRadius: "24px", padding: "32px", boxShadow: "0 15px 35px rgba(0,0,0,0.2)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                        <Wallet size={28} color="white" />
                        <div style={{ fontSize: "18px", opacity: 0.9, color: "white" }}>Net Savings</div>
                      </div>
                      <div style={{ fontSize: "38px", fontWeight: "800", color: savings >= 0 ? "#1c4a27ff" : "#ef4444" }}>
                        {formatCurrency(savings)}
                      </div>
                    </div>
                  </div>

                  {/* Charts & Table - same as before */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", marginBottom: "50px" }}>
                    {/* Pie Chart */}
                    <div style={{ background: "white", borderRadius: "24px", padding: "32px", boxShadow: "0 15px 35px rgba(0,0,0,0.1)" }}>
                      <h3 style={{ textAlign: "center", fontSize: "22px", fontWeight: "700", marginBottom: "24px", color: "#4f46e5" }}>
                        Income vs Expense
                      </h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <RePie>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value">
                            {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                          </Pie>
                          <Tooltip formatter={formatCurrency} />
                        </RePie>
                      </ResponsiveContainer>
                    </div>

                    {/* Bar Chart */}
                    <div style={{ background: "white", borderRadius: "24px", padding: "32px", boxShadow: "0 15px 35px rgba(0,0,0,0.1)" }}>
                      <h3 style={{ textAlign: "center", fontSize: "22px", fontWeight: "700", marginBottom: "24px", color: "#4f46e5" }}>
                        Top Spending Categories
                      </h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData}>
                          <XAxis dataKey="name" angle={-20} textAnchor="end" height={80} />
                          <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                          <Tooltip formatter={formatCurrency} />
                          <Bar dataKey="spent" radius={[10,10,0,0]}>
                            {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Category Table */}
                  <div style={{ background: "white", borderRadius: "24px", padding: "32px", boxShadow: "0 15px 35px rgba(0,0,0,0.1)" }}>
                    <h2 style={{ textAlign: "center", fontSize: "26px", fontWeight: "800", color: "#4f46e5", marginBottom: "24px" }}>
                      {currentMonthName} {currentYear} - Category Breakdown
                    </h2>
                    {categories.length === 0 ? (
                      <p style={{ textAlign: "center", color: "#94a3b8", padding: "40px" }}>
                        No expenses yet this month
                      </p>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                          <thead>
                            <tr style={{ background: "#f1f5f9" }}>
                              <th style={{ padding: "16px", textAlign: "left" }}>Category</th>
                              <th style={{ padding: "right" }}>Spent</th>
                              <th style={{ padding: "16px", textAlign: "right" }}>Budget</th>
                              <th style={{ padding: "16px", textAlign: "right" }}>Remaining</th>
                              <th style={{ padding: "16px", textAlign: "center" }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {categories
                              .sort((a, b) => (b.spent || 0) - (a.spent || 0))
                              .map((cat) => {
                                const remaining = (cat.budget || 0) - (cat.spent || 0);
                                const isOver = remaining < 0;
                                return (
                                  <tr key={cat.id}>
                                    <td style={{ padding: "16px" }}>{cat.name}</td>
                                    <td style={{ padding: "16px", textAlign: "right", color: "#ef4444" }}>
                                      {formatCurrency(cat.spent || 0)}
                                    </td>
                                    <td style={{ padding: "16px", textAlign: "right" }}>{formatCurrency(cat.budget || 0)}</td>
                                    <td style={{ padding: "16px", textAlign: "right", color: isOver ? "#ef4444" : "#10b981" }}>
                                      {formatCurrency(Math.abs(remaining))}
                                    </td>
                                    <td style={{ padding: "16px", textAlign: "center" }}>
                                      <span style={{ padding: "8px 20px", borderRadius: "999px", background: isOver ? "#fee2e2" : "#f0fdf4", color: isOver ? "#991b1b" : "#166534" }}>
                                        {isOver ? "Over Budget" : "Under Budget"}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* OTHER FULL PAGES */}
        {activeItem === "Income & Expense" && <IncomeExpense />}
        {activeItem === "Budget" && <Budget />}
        {activeItem === "Categories" && <Categories />}
        {activeItem === "Reports & Charts" && <Reports />}
      </div>
    </div>
  );
}