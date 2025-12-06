// src/components/Reports.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, LineChart, Line
} from "recharts";

const API_URL = "http://127.0.0.1:8000";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount || 0);
};

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4", "#f97316"];

const MonthYearPicker = ({ selectedYear, selectedMonth, onChange }) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i);
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    name: new Date(0, i).toLocaleString("default", { month: "long" }),
  }));

  return (
    <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", margin: "20px 0" }}>
      <select
        value={selectedMonth}
        onChange={(e) => onChange(selectedYear, parseInt(e.target.value))}
        style={{ padding: "12px 24px", borderRadius: "12px", border: "2px solid #e0e7ff", background: "white", fontWeight: "600" }}
      >
        {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
      </select>
      <select
        value={selectedYear}
        onChange={(e) => onChange(parseInt(e.target.value), selectedMonth)}
        style={{ padding: "12px 24px", borderRadius: "12px", border: "2px solid #e0e7ff", background: "white", fontWeight: "600" }}
      >
        {years.map(y => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
};

export default function Reports() {
  const [activeTab, setActiveTab] = useState("table"); // "table" or "charts"
  const [viewMode, setViewMode] = useState("month");   // "month" or "year"
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [yearlyReport, setYearlyReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("access_token");
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  const fetchMonthlyReport = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/reports/?year=${selectedYear}&month=${selectedMonth}`, headers);
      setMonthlyReport(res.data);
    } catch (err) {
      console.error(err);
      setMonthlyReport(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchYearlyReport = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const months = Array.from({ length: 12 }, (_, i) => i + 1);
      const results = await Promise.all(
        months.map(m =>
          axios.get(`${API_URL}/api/reports/?year=${selectedYear}&month=${m}`, headers)
            .then(res => res.data)
            .catch(() => null)
        )
      );

      let totalIncome = 0, totalExpense = 0;
      const monthlyData = {}, catMap = {};

      results.forEach((data, idx) => {
        if (data) {
          totalIncome += data.income || 0;
          totalExpense += data.expenses || 0;
          const monthName = new Date(selectedYear, idx).toLocaleString('default', { month: 'long' });
          monthlyData[monthName] = {
            income: data.income || 0,
            expense: data.expenses || 0,
            savings: (data.income || 0) - (data.expenses || 0)
          };
          (data.categories || []).forEach(c => {
            catMap[c.category] = (catMap[c.category] || 0) + (c.spent || 0);
          });
        }
      });

      const topCategories = Object.entries(catMap)
        .map(([category, total_spent]) => ({ category, total_spent: total_spent }))
        .sort((a, b) => b.total_spent - a.total_spent)
        .slice(0, 10);

      setYearlyReport({
        total_income: totalIncome,
        total_expense: totalExpense,
        total_savings: totalIncome - totalExpense,
        monthly_breakdown: monthlyData,
        all_months_data: results.filter(Boolean),
        top_categories: topCategories
      });
    } catch (err) {
      console.error(err);
      setYearlyReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === "month") {
      fetchMonthlyReport();
    } else {
      fetchYearlyReport();
    }
  }, [viewMode, selectedYear, selectedMonth, token]);

  if (loading) {
    return <div style={{ textAlign: "center", padding: "100px", fontSize: "24px", color: "#4f46e5" }}>Loading reports...</div>;
  }

  const report = viewMode === "month" ? monthlyReport : yearlyReport;
  if (!report) {
    return <div style={{ textAlign: "center", padding: "100px", color: "#94a3b8" }}>No data available</div>;
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e0e7ff 0%, #c3dafe 100%)",
      padding: "30px 20px",
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ maxWidth: "1500px", margin: "0 auto" }}>

        <h1 style={{
          fontSize: "3.5rem",
          fontWeight: "900",
          textAlign: "center",
          background: "linear-gradient(to right, #4f46e5, #7c3aed)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: "1.5rem"
        }}>
          Reports & Analytics
        </h1>

        {/* Tabs: Table vs Charts */}
        <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginBottom: "30px", flexWrap: "wrap" }}>
          <button
            onClick={() => setActiveTab("table")}
            style={{
              padding: "14px 40px",
              fontSize: "18px",
              fontWeight: "700",
              borderRadius: "16px",
              border: "none",
              background: activeTab === "table" ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "#e2e8f0",
              color: activeTab === "table" ? "white" : "#64748b",
              cursor: "pointer",
              boxShadow: activeTab === "table" ? "0 10px 25px rgba(124,58,237,0.4)" : "none"
            }}
          >
            Table Report
          </button>
          <button
            onClick={() => setActiveTab("charts")}
            style={{
              padding: "14px 40px",
              fontSize: "18px",
              fontWeight: "700",
              borderRadius: "16px",
              border: "none",
              background: activeTab === "charts" ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "#e2e8f0",
              color: activeTab === "charts" ? "white" : "#64748b",
              cursor: "pointer",
              boxShadow: activeTab === "charts" ? "0 10px 25px rgba(124,58,237,0.4)" : "none"
            }}
          >
            Charts & Graphs
          </button>
        </div>

        {/* View Mode: Monthly / Yearly */}
        <div style={{ textAlign: "center", margin: "20px 0" }}>
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
            style={{
              padding: "12px 32px",
              fontSize: "17px",
              borderRadius: "12px",
              border: "none",
              background: "#4f46e5",
              color: "white",
              fontWeight: "600"
            }}
          >
            <option value="month">Monthly View</option>
            <option value="year">Yearly View (All 12 Months)</option>
          </select>

          {viewMode === "month" ? (
            <MonthYearPicker selectedYear={selectedYear} selectedMonth={selectedMonth} onChange={(y, m) => {
              setSelectedYear(y); setSelectedMonth(m);
            }} />
          ) : (
            <div style={{ margin: "20px 0" }}>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                style={{ padding: "12px 32px", borderRadius: "12px", border: "none", background: "#4f46e5", color: "white", fontWeight: "600" }}
              >
                {[2028, 2027, 2026, 2025, 2024, 2023].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}
        </div>

        {/* TABLE REPORT TAB */}
        {activeTab === "table" && (
          <div className="card">
            <h2 style={{ textAlign: "center", color: "#4f46e5", marginBottom: "20px" }}>
              {viewMode === "month"
                ? `${new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long' })} ${selectedYear} - Detailed Report`
                : `${selectedYear} - Full Year Report`}
            </h2>

            {viewMode === "month" && monthlyReport?.categories?.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
                  <thead>
                    <tr style={{ background: "#4f46e5", color: "white" }}>
                      <th style={{ padding: "16px", textAlign: "left" }}>Category</th>
                      <th style={{ padding: "16px", textAlign: "right" }}>Spent</th>
                      <th style={{ padding: "16px", textAlign: "right" }}>Budget</th>
                      <th style={{ padding: "16px", textAlign: "right" }}>Remaining</th>
                      <th style={{ padding: "16px", textAlign: "center" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyReport.categories
                      .sort((a, b) => (b.spent || 0) - (a.spent || 0))
                      .map(cat => {
                        const remaining = (cat.budget || 0) - (cat.spent || 0);
                        const isOver = remaining < 0;
                        return (
                          <tr key={cat.category} style={{ borderBottom: "1px solid #e2e8f0" }}>
                            <td style={{ padding: "16px", fontWeight: "500" }}>{cat.category}</td>
                            <td style={{ padding: "16px", textAlign: "right", color: "#ef4444" }}>
                              {formatCurrency(cat.spent || 0)}
                            </td>
                            <td style={{ padding: "16px", textAlign: "right" }}>{formatCurrency(cat.budget || 0)}</td>
                            <td style={{ padding: "16px", textAlign: "right", fontWeight: "700", color: isOver ? "#ef4444" : "#10b981" }}>
                              {formatCurrency(Math.abs(remaining))}
                            </td>
                            <td style={{ padding: "16px", textAlign: "center" }}>
                              <span style={{
                                padding: "8px 20px",
                                borderRadius: "999px",
                                background: isOver ? "#fee2e2" : "#f0fdf4",
                                color: isOver ? "#991b1b" : "#166534",
                                fontWeight: "600"
                              }}>
                                {isOver ? "Over Budget" : "Under Budget"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            ) : viewMode === "year" && yearlyReport?.all_months_data ? (
              // Show all months in one big table for yearly view
              yearlyReport.all_months_data.flatMap(monthData => 
                (monthData.categories || []).map(cat => ({
                  month: new Date(selectedYear, monthData.month - 1).toLocaleString('default', { month: 'short' }),
                  ...cat
                }))
              ).length > 0 ? (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#7c3aed", color: "white" }}>
                        <th style={{ padding: "16px" }}>Month</th>
                        <th style={{ padding: "16px" }}>Category</th>
                        <th style={{ padding: "16px", textAlign: "right" }}>Spent</th>
                        <th style={{ padding: "16px", textAlign: "right" }}>Budget</th>
                      </tr>
                    </thead>
                    <tbody>
                      {yearlyReport.all_months_data.flatMap(monthData =>
                        (monthData.categories || []).map(cat => {
                          const monthName = new Date(selectedYear, monthData.month - 1).toLocaleString('default', { month: 'short' });
                          return (
                            <tr key={`${monthData.month}-${cat.category}`}>
                              <td style={{ padding: "12px", fontWeight: "600" }}>{monthName}</td>
                              <td style={{ padding: "12px" }}>{cat.category}</td>
                              <td style={{ padding: "12px", textAlign: "right", color: "#ef4444" }}>
                                {formatCurrency(cat.spent || 0)}
                              </td>
                              <td style={{ padding: "12px", textAlign: "right" }}>{formatCurrency(cat.budget || 0)}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>No records found for {selectedYear}</p>
              )
            ) : (
              <p style={{ textAlign: "center", padding: "60px", color: "#64748b" }}>
                No expenses recorded for this period
              </p>
            )}
          </div>
        )}

        {/* CHARTS TAB */}
        {activeTab === "charts" && (
          <>
            {viewMode === "month" && monthlyReport && (
              <>
                <div className="card">
                  <h3>Income vs Expense</h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Income", value: monthlyReport.income || 0, fill: "#10b981" },
                          { name: "Expense", value: monthlyReport.expenses || 0, fill: "#ef4444" }
                        ]}
                        cx="50%" cy="50%" outerRadius={120} label
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip formatter={formatCurrency} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h3>Category-wise Spending</h3>
                  <ResponsiveContainer width="100%" height={450}>
                    <BarChart data={(monthlyReport.categories || []).map((c, i) => ({ ...c, fill: COLORS[i % COLORS.length] }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" angle={-40} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip formatter={formatCurrency} />
                      <Bar dataKey="spent" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            {viewMode === "year" && yearlyReport && (
              <>
                <div className="card">
                  <h3>Income, Expense & Savings Trend - {selectedYear}</h3>
                  <ResponsiveContainer width="100%" height={500}>
                    <LineChart data={Object.entries(yearlyReport.monthly_breakdown || {}).map(([m, d]) => ({ month: m, ...d }))}>
                      <CartesianGrid />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                      <Tooltip formatter={formatCurrency} />
                      <Legend />
                      <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={4} />
                      <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={4} />
                      <Line type="monotone" dataKey="savings" stroke="#f59e0b" strokeWidth={4} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", margin: "40px 0" }}>
                  {[
                    { label: "Total Income", value: yearlyReport.total_income, color: "#10b981" },
                    { label: "Total Expense", value: yearlyReport.total_expense, color: "#ef4444" },
                    { label: "Net Savings", value: yearlyReport.total_savings, color: "#f59e0b" }
                  ].map(item => (
                    <div key={item.label} style={{ background: "white", padding: "30px", borderRadius: "20px", textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
                      <div style={{ fontSize: "1.4rem", color: "#64748b" }}>{item.label}</div>
                      <div style={{ fontSize: "2.8rem", fontWeight: "800", color: item.color }}>
                        {formatCurrency(item.value)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3>Top Spending Categories of {selectedYear}</h3>
                  <ResponsiveContainer width="100%" height={450}>
                    <PieChart>
                      <Pie
                        data={yearlyReport.top_categories}
                        dataKey="total_spent"
                        nameKey="category"
                        cx="50%" cy="50%" outerRadius={140}
                        label>
                        {yearlyReport.top_categories.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={formatCurrency} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </>
        )}

      </div>

      <style jsx>{`
        .card {
          background: white;
          border-radius: 24px;
          padding: 32px;
          margin: 32px 0;
          box-shadow: 0 15px 40px rgba(0,0,0,0.12);
          color: #1e293b;
        }
        .card h3 {
          font-size: 1.9rem;
          font-weight: 700;
          text-align: "center";
          margin-bottom: 24px;
          color: #4f46e5;
        }
      `}</style>
    </div>
  );
}