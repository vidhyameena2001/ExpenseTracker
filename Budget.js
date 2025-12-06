// import { useState, useEffect } from "react";
// import axios from "axios";

// const API_URL = "http://127.0.0.1:8000";

// export default function Budget() {
//   const [categories, setCategories] = useState([]);
//   const [summary, setSummary] = useState({}); // From /api/budget-summary/
//   const [profile, setProfile] = useState({ fixed_expenses: 0, savings_target_percent: 33 });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [assigning, setAssigning] = useState(false);

//   const token = localStorage.getItem("access_token");

//   // Fetch all data: categories + summary + user profile
//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       const [catRes, sumRes, profRes] = await Promise.all([
//         axios.get(`${API_URL}/api/categories/`, { headers: { Authorization: `Bearer ${token}` } }),
//         axios.get(`${API_URL}/api/budget-summary/`, { headers: { Authorization: `Bearer ${token}` } }),
//         axios.get(`${API_URL}/api/user-profile/`, { headers: { Authorization: `Bearer ${token}` } }),
//       ]);

//       setCategories(catRes.data.categories || []);
//       setSummary(sumRes.data || {});
//       setProfile(profRes.data || { fixed_expenses: 0, savings_target_percent: 33 });
//     } catch (err) {
//       console.error(err);
//       setError("Failed to load budget data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (!token) {
//       setError("Please login to view budgets");
//       setLoading(false);
//       return;
//     }
//     fetchData();
//   }, [token]);

//   // Update fixed expenses or savings %
//   const handleProfileChange = async (field, value) => {
//     if (!value || value < 0) return;
//     try {
//       await axios.post(
//         `${API_URL}/api/user-profile/`,
//         { [field]: field === "savings_target_percent" ? parseInt(value) : parseFloat(value) },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setProfile((prev) => ({ ...prev, [field]: value }));
//       setSuccess("Settings saved!");
//       setTimeout(() => setSuccess(""), 3000);
//       fetchData(); // Refresh summary
//     } catch (err) {
//       setError("Failed to save settings");
//     }
//   };

//   // Auto-assign budgets based on current month income
//   const handleAutoAssign = async () => {
//     try {
//       setAssigning(true);
//       setError("");
//       const res = await axios.post(
//         `${API_URL}/api/auto-assign-budgets/`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setSuccess(res.data.message || "Budgets auto-assigned successfully!");
//       await fetchData(); // Refresh everything
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to auto-assign budgets");
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // Manual budget update (your original logic)
//   const handleBudgetChange = async (id, newBudget) => {
//     const value = parseFloat(newBudget);
//     if (isNaN(value) || value < 0) return;

//     try {
//       const res = await axios.put(
//         `${API_URL}/api/categories/${id}/update-budget/`,
//         { budget: value },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );

//       setCategories((prev) =>
//         prev.map((cat) => (cat.id === id ? { ...cat, budget: res.data.budget } : cat))
//       );
//       setSuccess("Budget updated!");
//       setTimeout(() => setSuccess(""), 3000);
//       fetchData(); // Refresh summary for accurate spendable warning
//     } catch (err) {
//       console.error(err);
//       setError("Failed to update budget");
//     }
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 0,
//     }).format(amount || 0);
//   };

//   if (loading) return <div style={{ padding: "60px", textAlign: "center", fontSize: "18px" }}>Loading budgets...</div>;
//   if (error) return <div style={{ padding: "20px", color: "#dc2626", textAlign: "center", background: "#fee2e2", borderRadius: "12px", margin: "20px" }}>{error}</div>;

//   const totalBudget = categories.reduce((sum, cat) => sum + parseFloat(cat.budget || 0), 0);
//   const spendable = summary.spendable || 0;
//   const incomeThisMonth = summary.total_income_this_month || 0;

//   return (
//     <div style={{ padding: "30px", fontFamily: "system-ui, sans-serif", maxWidth: "1200px", margin: "0 auto" }}>
//       <h2 style={{ textAlign: "center", fontSize: "32px", marginBottom: "10px", color: "#1e293b", fontWeight: "700" }}>
//         Monthly Budget Planner
//       </h2>
//       <p style={{ textAlign: "center", color: "#64748b", marginBottom: "40px", fontSize: "18px" }}>
//         Smart budgeting based on your income this month
//       </p>

//       {/* Success Message */}
//       {success && (
//         <div style={{
//           background: "#dcfce7", color: "#166534", padding: "16px", borderRadius: "12px",
//           textAlign: "center", marginBottom: "24px", border: "1px solid #22c55e", fontWeight: "600"
//         }}>
//           {success}
//         </div>
//       )}

//       {/* Budget Settings Card */}
//       <div style={{
//         background: "white", padding: "24px", borderRadius: "20px", marginBottom: "30px",
//         boxShadow: "0 10px 30px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0"
//       }}>
//         <h3 style={{ fontSize: "22px", marginBottom: "20px", color: "#1e293b" }}>Budget Settings</h3>

//         <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "24px" }}>
//           <div>
//             <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
//               Fixed Expenses (Rent, EMI, etc.) ₹
//             </label>
//             <input
//               type="number"
//               value={profile.fixed_expenses || ""}
//               onBlur={(e) => handleProfileChange("fixed_expenses", e.target.value)}
//               placeholder="e.g. 15000"
//               style={inputStyle}
//             />
//           </div>
//           <div>
//             <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
//               Savings Target (% of income)
//             </label>
//             <input
//               type="number"
//               min="0"
//               max="100"
//               value={profile.savings_target_percent || 33}
//               onBlur={(e) => handleProfileChange("savings_target_percent", e.target.value)}
//               style={inputStyle}
//             />
//           </div>
//         </div>

//         {/* Auto Assign Button */}
//         <button
//           onClick={handleAutoAssign}
//           disabled={assigning || incomeThisMonth === 0}
//           style={{
//             padding: "14px 32px",
//             background: assigning || incomeThisMonth === 0 ? "#94a3b8" : "linear-gradient(135deg, #10b981, #059669)",
//             color: "white",
//             border: "none",
//             borderRadius: "12px",
//             fontSize: "16px",
//             fontWeight: "600",
//             cursor: assigning || incomeThisMonth === 0 ? "not-allowed" : "pointer",
//             boxShadow: "0 8px 20px rgba(16, 185, 129, 0.3)",
//             transition: "all 0.3s"
//           }}
//         >
//           {assigning ? "Assigning Budgets..." : incomeThisMonth === 0 ? "No Income This Month" : "Auto-Assign Budgets from Income"}
//         </button>

//         {incomeThisMonth > 0 && (
//           <div style={{ marginTop: "16px", color: "#059669", fontWeight: "600", fontSize: "18px" }}>
//             This month’s income: {formatCurrency(incomeThisMonth)} → Safe to spend: {formatCurrency(spendable)}
//           </div>
//         )}
//       </div>

//       {/* Overspending Warning */}
//       {totalBudget > spendable && spendable > 0 && (
//         <div style={{
//           background: "#fee2e2", color: "#991b1b", padding: "18px", borderRadius: "12px",
//           borderLeft: "5px solid #ef4444", marginBottom: "30px", fontWeight: "600"
//         }}>
//           Warning: Your total budgets ({formatCurrency(totalBudget)}) exceed safe spending limit ({formatCurrency(spendable)}) by{" "}
//           {formatCurrency(totalBudget - spendable)}!
//         </div>
//       )}

//       {/* Budget Table */}
//       <div style={{
//         background: "white", borderRadius: "20px", overflow: "hidden",
//         boxShadow: "0 15px 35px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0"
//       }}>
//         <table style={{ width: "100%", borderCollapse: "collapse" }}>
//           <thead>
//             <tr style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white" }}>
//               <th style={th}>Category</th>
//               <th style={th}>Spent</th>
//               <th style={th}>Budget</th>
//               <th style={th}>Remaining</th>
//               <th style={th}>Set Budget</th>
//             </tr>
//           </thead>
//           <tbody>
//             {categories.length === 0 ? (
//               <tr>
//                 <td colSpan="5" style={{ ...td, textAlign: "center", padding: "60px", color: "#64748b", fontSize: "18px" }}>
//                   No categories yet. Go to Categories page and create some!
//                 </td>
//               </tr>
//             ) : (
//               categories.map((cat) => {
//                 const spent = parseFloat(cat.total_expense || 0);
//                 const budget = parseFloat(cat.budget || 0);
//                 const remaining = budget - spent;
//                 const percentage = budget > 0 ? (spent / budget) * 100 : 0;
//                 const isOver = remaining < 0;

//                 return (
//                   <tr
//                     key={cat.id}
//                     style={{
//                       background: isOver ? "#fef2f2" : percentage > 80 ? "#fffbeb" : "white",
//                       borderLeft: isOver ? "5px solid #ef4444" : percentage > 80 ? "5px solid #f59e0b" : "5px solid transparent",
//                       transition: "background 0.3s"
//                     }}
//                   >
//                     <td style={td}>
//                       <strong style={{ fontSize: "16px" }}>{cat.name}</strong>
//                       {cat.description && (
//                         <div style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
//                           {cat.description}
//                         </div>
//                       )}
//                     </td>
//                     <td style={td}>{formatCurrency(spent)}</td>
//                     <td style={td}>{formatCurrency(budget)}</td>
//                     {/* <td style={{ ...td, fontWeight: "700", color: remaining < 0 ? "#dc2626" : remaining <= budget * 0.2 ? "#f59e0b" : "#16a34a" }}>
//                        {remaining < 0 ? (
//                           <>−{formatCurrency(Math.abs(remaining))}</>
//                        ) : remaining === 0 ? (
//                          "₹0"
//                        ) : (
//                          formatCurrency(remaining)
//                        )}
//                        {remaining < 0 && <span style={{ marginLeft: "6px", fontSize: "12px", opacity: 0.8 }}>Over budget</span>}
//                        {remaining > 0 && remaining <= budget * 0.1 && <span style={{ marginLeft: "6px", fontSize: "12px", color: "#f59e0b" }}>Almost used</span>}
//                     </td> */}
//                     <td style={{ ...td, fontWeight: "700", color: remaining < 0 ? "#dc2626" : "#16a34a" }}>
//                       {remaining < 0 ? (
//                         <span>
//                            {formatCurrency(Math.abs(remaining))} <span style={{ fontWeight: "500", opacity: 0.9 }}>(Over by)</span>
//                         </span>
//                       ) : remaining === 0 ? (
//                         <span style={{ color: "#f59e0b" }}>₹0</span>
//                       ) : (
//                         formatCurrency(remaining)
//                       )}
//                     </td>
//                     <td style={td}>
//                       <input
//                         type="number"
//                         min="0"
//                         step="100"
//                         defaultValue={budget || ""}
//                         placeholder="0"
//                         onBlur={(e) => {
//                           const val = e.target.value.trim();
//                           if (val && parseFloat(val) !== budget) {
//                             handleBudgetChange(cat.id, val);
//                           }
//                         }}
//                         style={{
//                           width: "120px",
//                           padding: "10px 14px",
//                           border: "2px solid #e5e7eb",
//                           borderRadius: "10px",
//                           fontSize: "15px",
//                           fontWeight: "600",
//                           background: "#f8fafc"
//                         }}
//                       />
//                     </td>
//                   </tr>
//                 );
//               })
//             )}
//           </tbody>
//         </table>
//       </div>

//       <div style={{ marginTop: "40px", textAlign: "center", color: "#64748b", fontSize: "15px" }}>
//         <p>Pro tip: Add income → Click "Auto-Assign Budgets→ Done!</p>
//         <p>Set a budget of 0 to hide a category from alerts.</p>
//       </div>
//     </div>
//   );
// }

// // Reusable styles
// const th = {
//   padding: "18px 24px",
//   textAlign: "left",
//   fontWeight: "600",
//   fontSize: "15px",
// };

// const td = {
//   padding: "18px 24px",
//   borderBottom: "1px solid #e5e7eb",
//   verticalAlign: "top",
// };

// const inputStyle = {
//   width: "100%",
//   padding: "12px 16px",
//   border: "2px solid #e5e7eb",
//   borderRadius: "10px",
//   fontSize: "16px",
//   background: "#f8fafc",
// };


// // src/components/Budget.js
// import { useState, useEffect } from "react";
// import axios from "axios";

// const API_URL = "http://127.0.0.1:8000";

// export default function Budget() {
//   const [categories, setCategories] = useState([]);
//   const [summary, setSummary] = useState({});
//   const [profile, setProfile] = useState({ fixed_expenses: 0, savings_target_percent: 33 });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [assigning, setAssigning] = useState(false);
//   const token = localStorage.getItem("access_token");

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       const [catRes, sumRes, profRes] = await Promise.all([
//         axios.get(`${API_URL}/api/categories-with-budget/`, { headers: { Authorization: `Bearer ${token}` } }),
//         axios.get(`${API_URL}/api/budget-summary/`, { headers: { Authorization: `Bearer ${token}` } }),
//         axios.get(`${API_URL}/api/user-profile/`, { headers: { Authorization: `Bearer ${token}` } }),
//       ]);
//       setCategories(catRes.data.categories || []);
//       setSummary(sumRes.data || {});
//       setProfile(profRes.data || { fixed_expenses: 0, savings_target_percent: 33 });
//     } catch (err) {
//       setError("Failed to load budget data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (token) fetchData();
//   }, [token]);

//   const handleProfileChange = async (field, value) => {
//     if (!value || value < 0) return;
//     try {
//       await axios.post(`${API_URL}/api/user-profile/`, { [field]: value }, { headers: { Authorization: `Bearer ${token}` } });
//       setProfile(prev => ({ ...prev, [field]: value }));
//       setSuccess("Settings saved!");
//       setTimeout(() => setSuccess(""), 3000);
//       fetchData();
//     } catch (err) {
//       setError("Failed to save settings");
//     }
//   };

//   const handleAutoAssign = async () => {
//     try {
//       setAssigning(true);
//       const res = await axios.post(`${API_URL}/api/auto-assign-budgets/`, {}, { headers: { Authorization: `Bearer ${token}` } });
//       setSuccess(res.data.message || "Budgets assigned!");
//       await fetchData();
//     } catch (err) {
//       setError(err.response?.data?.error || "Failed to assign");
//     } finally {
//       setAssigning(false);
//     }
//   };

//   const handleBudgetChange = async (id, newBudget) => {
//     const value = parseFloat(newBudget);
//     if (isNaN(value) || value < 0) return;
//     try {
//       await axios.put(`${API_URL}/api/categories/${id}/update-monthly-budget/`, { budget: value }, { headers: { Authorization: `Bearer ${token}` } });
//       setCategories(prev => prev.map(cat => cat.id === id ? { ...cat, budget: value } : cat));
//       setSuccess("Budget updated!");
//       setTimeout(() => setSuccess(""), 3000);
//     } catch (err) {
//       setError("Failed to update budget");
//     }
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(amount || 0);
//   };

//   if (loading) return <div style={{ padding: "60px", textAlign: "center" }}>Loading budgets...</div>;
//   if (error) return <div style={{ padding: "20px", color: "#dc2626", background: "#fee2e2", borderRadius: "12px", margin: "20px" }}>{error}</div>;

//   const totalBudget = categories.reduce((sum, cat) => sum + (cat.budget || 0), 0);
//   const spendable = summary.spendable || 0;
//   const incomeThisMonth = summary.total_income_this_month || 0;

//   return (
//     <div style={{ padding: "30px", fontFamily: "system-ui, sans-serif", maxWidth: "1200px", margin: "0 auto" }}>
//       <h2 style={{ textAlign: "center", fontSize: "32px", marginBottom: "10px", color: "#1e293b", fontWeight: "700" }}>
//         Monthly Budget Planner ({new Date().toLocaleString('default', { month: 'long', year: 'numeric' })})
//       </h2>
//       <p style={{ textAlign: "center", color: "#64748b", marginBottom: "40px" }}>
//         Smart budgeting based on your income this month
//       </p>

//       {success && <div style={{ background: "#dcfce7", color: "#166534", padding: "16px", borderRadius: "12px", textAlign: "center", marginBottom: "24px", border: "1px solid #22c55e" }}>{success}</div>}

//       <div style={{ background: "white", padding: "24px", borderRadius: "20px", marginBottom: "30px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
//         <h3 style={{ fontSize: "22px", marginBottom: "20px" }}>Budget Settings</h3>
//         <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
//           <div>
//             <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Fixed Expenses (Rent, EMI) ₹</label>
//             <input type="number" value={profile.fixed_expenses || ""} onBlur={(e) => handleProfileChange("fixed_expenses", e.target.value)} style={inputStyle} />
//           </div>
//           <div>
//             <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Savings Target (%)</label>
//             <input type="number" min="0" max="100" value={profile.savings_target_percent || 33} onBlur={(e) => handleProfileChange("savings_target_percent", e.target.value)} style={inputStyle} />
//           </div>
//         </div>
//         <button onClick={handleAutoAssign} disabled={assigning || incomeThisMonth === 0} style={{ padding: "14px 32px", background: assigning || incomeThisMonth === 0 ? "#94a3b8" : "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "12px", fontSize: "16px", fontWeight: "600", cursor: "pointer", marginTop: "20px" }}>
//           {assigning ? "Assigning..." : incomeThisMonth === 0 ? "No Income" : "Auto-Assign Monthly Budgets"}
//         </button>
//         {incomeThisMonth > 0 && <div style={{ marginTop: "16px", color: "#059669", fontWeight: "600" }}>Income: {formatCurrency(incomeThisMonth)} → Safe to spend: {formatCurrency(spendable)}</div>}
//       </div>

//       {totalBudget > spendable && spendable > 0 && (
//         <div style={{ background: "#fee2e2", color: "#991b1b", padding: "18px", borderRadius: "12px", borderLeft: "5px solid #ef4444", marginBottom: "30px" }}>
//           Warning: Total budget ({formatCurrency(totalBudget)}) exceeds safe limit ({formatCurrency(spendable)}) by {formatCurrency(totalBudget - spendable)}
//         </div>
//       )}

//       <div style={{ background: "white", borderRadius: "20px", overflow: "hidden", boxShadow: "0 15px 35px rgba(0,0,0,0.1)" }}>
//         <table style={{ width: "100%", borderCollapse: "collapse" }}>
//           <thead style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white" }}>
//             <tr>
//               <th style={th}>Category</th>
//               <th style={th}>Spent (This Month)</th>
//               <th style={th}>Budget (This Month)</th>
//               <th style={th}>Remaining</th>
//               <th style={th}>Set Budget</th>
//             </tr>
//           </thead>
//           <tbody>
//             {categories.map((cat) => {
//               const spent = cat.spent || 0;
//               const budget = cat.budget || 0;
//               const remaining = budget - spent;
//               return (
//                 <tr key={cat.id} style={{ background: remaining < 0 ? "#fef2f2" : "white" }}>
//                   <td style={td}><strong>{cat.name}</strong></td>
//                   <td style={td}>{formatCurrency(spent)}</td>
//                   <td style={td}>{formatCurrency(budget)}</td>
//                   <td style={{ ...td, color: remaining < 0 ? "#dc2626" : "#16a34a", fontWeight: "700" }}>
//                     {remaining < 0 ? `-${formatCurrency(Math.abs(remaining))}` : formatCurrency(remaining)}
//                   </td>
//                   <td style={td}>
//                     <input
//                       type="number"
//                       min="0"
//                       step="100"
//                       defaultValue={budget || ""}
//                       onBlur={(e) => {
//                         const val = e.target.value.trim();
//                         if (val && parseFloat(val) !== budget) handleBudgetChange(cat.id, val);
//                       }}
//                       style={{ width: "120px", padding: "10px", border: "2px solid #e5e7eb", borderRadius: "10px", fontSize: "15px" }}
//                     />
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// const th = { padding: "18px 24px", textAlign: "left", fontWeight: "600" };
// const td = { padding: "18px 24px", borderBottom: "1px solid #e5e7eb" };
// const inputStyle = { width: "100%", padding: "12px 16px", border: "2px solid #e5e7eb", borderRadius: "10px", fontSize: "16px", background: "#f8fafc" };


// src/components/Budget.js
import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

// Reusable Month + Year Picker Component
const MonthYearPicker = ({ selectedYear, selectedMonth, onChange }) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i); // 3 past + 3 future
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    name: new Date(0, i).toLocaleString("default", { month: "long" }),
  }));

  return (
    <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
      <select
        value={selectedMonth}
        onChange={(e) => onChange(selectedYear, parseInt(e.target.value))}
        style={inputStyle}
      >
        {months.map((m) => (
          <option key={m.value} value={m.value}>
            {m.name}
          </option>
        ))}
      </select>
      <select
        value={selectedYear}
        onChange={(e) => onChange(parseInt(e.target.value), selectedMonth)}
        style={inputStyle}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
};

export default function Budget() {
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState({});
  const [profile, setProfile] = useState({ fixed_expenses: 0, savings_target_percent: 33 });

  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [assigning, setAssigning] = useState(false);

  const token = localStorage.getItem("access_token");
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  // Fetch all data based on selected month/year
  const fetchData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError("");
      const params = `?year=${selectedYear}&month=${selectedMonth}`;

      const [catRes, sumRes, profRes] = await Promise.all([
        axios.get(`${API_URL}/api/categories-with-budget/${params}`, headers),
        axios.get(`${API_URL}/api/budget-summary/${params}`, headers),
        axios.get(`${API_URL}/api/user-profile/`, headers),
      ]);

      setCategories(catRes.data.categories || []);
      setSummary(sumRes.data || {});
      setProfile(profRes.data || { fixed_expenses: 0, savings_target_percent: 33 });
    } catch (err) {
      setError("Failed to load budget data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load data when token or month/year changes
  useEffect(() => {
    fetchData();
  }, [token, selectedYear, selectedMonth]);

  const handleProfileChange = async (field, value) => {
    if (!value || value < 0) return;
    try {
      await axios.post(`${API_URL}/api/user-profile/`, { [field]: value }, headers);
      setProfile((prev) => ({ ...prev, [field]: value }));
      setSuccess("Settings saved!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to save settings");
    }
  };

  const handleAutoAssign = async () => {
    try {
      setAssigning(true);
      setError("");
      const res = await axios.post(
        `${API_URL}/api/auto-assign-budgets/`,
        { year: selectedYear, month: selectedMonth },
        headers
      );
      setSuccess(res.data.message || `Budgets auto-assigned for ${summary.month_name} ${selectedYear}!`);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to auto-assign budgets");
    } finally {
      setAssigning(false);
    }
  };

  const handleBudgetChange = async (id, newBudget) => {
    const value = parseFloat(newBudget);
    if (isNaN(value) || value < 0) return;

    try {
      await axios.put(
        `${API_URL}/api/categories/${id}/update-monthly-budget/`,
        { budget: value, year: selectedYear, month: selectedMonth },
        headers
      );
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? { ...cat, budget: value } : cat))
      );
      setSuccess("Budget updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to update budget");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  if (loading)
    return (
      <div style={{ padding: "60px", textAlign: "center", fontSize: "18px" }}>
        Loading budgets for {summary.month_name || "selected month"}...
      </div>
    );

  if (error)
    return (
      <div
        style={{
          padding: "20px",
          color: "#dc2626",
          background: "#fee2e2",
          borderRadius: "12px",
          margin: "20px",
          textAlign: "center",
        }}
      >
        {error}
      </div>
    );

  const totalBudget = categories.reduce((sum, cat) => sum + (cat.budget || 0), 0);
  const spendable = summary.spendable || 0;
  const incomeThisMonth = summary.total_income_this_month || 0;

  return (
    <div
      style={{
        padding: "30px",
        fontFamily: "system-ui, sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      {/* Header with Month Picker */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h2
          style={{
            fontSize: "32px",
            marginBottom: "10px",
            color: "#1e293b",
            fontWeight: "700",
            display: "inline-flex",
            alignItems: "center",
            gap: "15px",
          }}
        >
          Monthly Budget Planner
          <MonthYearPicker
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onChange={(y, m) => {
              setSelectedYear(y);
              setSelectedMonth(m);
            }}
          />
        </h2>
        <p style={{ fontSize: "22px", color: "#ffffffff", fontWeight: "600" }}>
          {summary.month_name} {summary.year || selectedYear}
        </p>
      </div>

      <p style={{ textAlign: "center", color: "#ffffffff", marginBottom: "40px" }}>
        Smart budgeting based on your income
      </p>

      {success && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "16px",
            borderRadius: "12px",
            textAlign: "center",
            marginBottom: "24px",
            border: "1px solid #22c55e",
          }}
        >
          {success}
        </div>
      )}

      {/* Settings Card */}
      <div
        style={{
          background: "white",
          padding: "24px",
          borderRadius: "20px",
          marginBottom: "30px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
        }}
      >
        <h3 style={{ fontSize: "22px", marginBottom: "20px" }}>Budget Settings</h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          
          <div>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
              Savings Target (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={profile.savings_target_percent || 33}
              onBlur={(e) => handleProfileChange("savings_target_percent", e.target.value)}
              style={inputStyle}
            />
            
          <button
          onClick={handleAutoAssign}
          disabled={assigning || incomeThisMonth === 0}
          style={{
            padding: "14px 32px",
            background:
              assigning || incomeThisMonth === 0
                ? "#94a3b8"
                : "linear-gradient(135deg, #10b981, #059669)",
            color: "white",
            border: "none",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            marginTop: "20px",
          }}
        >
          {assigning
            ? "Assigning..."
            : incomeThisMonth === 0
            ? "No Income This Month"
            : "Auto-Assign Monthly Budgets"}
        </button>

        {incomeThisMonth > 0 && (
          <div style={{ marginTop: "16px", color: "#059669", fontWeight: "600" }}>
            Income: {formatCurrency(incomeThisMonth)} → Safe to spend: {formatCurrency(spendable)}
          </div>
        )}
          </div>
        </div>

        
      </div>

      {/* Warning if over budget */}
      {totalBudget > spendable && spendable > 0 && (
        <div
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            padding: "18px",
            borderRadius: "12px",
            borderLeft: "5px solid #ef4444",
            marginBottom: "30px",
          }}
        >
          Warning: Total budget ({formatCurrency(totalBudget)}) exceeds safe limit (
          {formatCurrency(spendable)}) by {formatCurrency(totalBudget - spendable)}
        </div>
      )}

      {/* Budget Table */}
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          overflow: "hidden",
          boxShadow: "0 15px 35px rgba(0,0,0,0.1)",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead
            style={{
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              color: "white",
            }}
          >
            <tr>
              <th style={th}>Category</th>
              <th style={th}>Spent</th>
              <th style={th}>Budget</th>
              <th style={th}>Remaining</th>
              <th style={th}>Set Budget</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ ...td, textAlign: "center", padding: "40px", color: "#64748b" }}>
                  No categories or budgets yet for this month.
                </td>
              </tr>
            ) : (
              categories.map((cat) => {
                const spent = cat.spent || 0;
                const budget = cat.budget || 0;
                const remaining = budget - spent;

                return (
                  <tr
                    key={cat.id}
                    style={{ background: remaining < 0 ? "#fef2f2" : "white" }}
                  >
                    <td style={td}>
                      <strong>{cat.name}</strong>
                    </td>
                    <td style={td}>{formatCurrency(spent)}</td>
                    <td style={td}>{formatCurrency(budget)}</td>
                    <td
                      style={{
                        ...td,
                        color: remaining < 0 ? "#dc2626" : "#16a34a",
                        fontWeight: "700",
                      }}
                    >
                      {remaining < 0
                        ? `-${formatCurrency(Math.abs(remaining))}`
                        : formatCurrency(remaining)}
                    </td>
                    <td style={td}>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        defaultValue={budget || ""}
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val && parseFloat(val) !== budget) {
                            handleBudgetChange(cat.id, val);
                          }
                        }}
                        style={{
                          width: "120px",
                          padding: "10px",
                          border: "2px solid #e5e7eb",
                          borderRadius: "10px",
                          fontSize: "15px",
                        }}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Styles
const th = { padding: "18px 24px", textAlign: "left", fontWeight: "600" };
const td = { padding: "18px 24px", borderBottom: "1px solid #e5e7eb" };
const inputStyle = {
  padding: "12px 16px",
  border: "2px solid #e5e7eb",
  borderRadius: "10px",
  fontSize: "16px",
  background: "#f8fafc",
  minWidth: "140px",
};