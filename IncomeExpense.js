import axios from "axios";
import { useState, useEffect } from "react";
// import Budget from "./Budget";

const API_URL = "http://127.0.0.1:8000";

const styles = {
  container: { padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" },
  bigButton: {
    padding: "22px 50px",
    border: "none",
    borderRadius: "18px",
    fontSize: "20px",
    fontWeight: "700",
    cursor: "pointer",
    color: "white",
    minWidth: "300px",
    boxShadow: "0 12px 35px rgba(0,0,0,0.2)",
    transition: "all 0.4s ease",
  },
  transactionBtn: { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  budgetBtn: { background: "linear-gradient(135deg, #7994e5ff, #5b7bd1ff)" },
  hideBtn: {
    width: "100%",
    padding: "16px",
    background: "#6b7280",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "18px",
    fontWeight: "600",
    cursor: "pointer",
    marginBottom: "25px",
  },
  form: {
    background: "rgba(255,255,255,0.95)",
    padding: "35px",
    borderRadius: "20px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.12)",
    marginBottom: "50px",
  },
  input: { width: "100%", padding: "16px", marginBottom: "20px", borderRadius: "12px", border: "2px solid #e1e5e9", fontSize: "16px", outline: "none", background: "white" },
  select: { width: "100%", padding: "16px", marginBottom: "20px", borderRadius: "12px", border: "2px solid #e1e5e9", fontSize: "16px", outline: "none", background: "white" },
  textarea: { width: "100%", padding: "16px", marginBottom: "20px", borderRadius: "12px", border: "2px solid #e1e5e9", fontSize: "16px", minHeight: "110px", resize: "vertical", background: "white" },
  submitBtn: {
    padding: "18px 40px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    border: "none",
    borderRadius: "16px",
    fontSize: "18px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 10px 30px rgba(102,126,234,0.4)",
  },
  section: {
    background: "rgba(255,255,255,0.95)",
    padding: "30px",
    borderRadius: "20px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    marginBottom: "40px",
  },
  sectionTitle: {
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "20px",
    textAlign: "center",
    color: "#1f2937",
  },
  incomeTitle: { color: "#065f46" },
  expenseTitle: { color: "#991b1b" },
  item: {
    padding: "20px",
    background: "white",
    borderRadius: "14px",
    marginBottom: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: (type) => ({
    padding: "10px 18px",
    borderRadius: "30px",
    fontWeight: "700",
    fontSize: "16px",
    background: type === "income" ? "#d1fae5" : "#fee2e2",
    color: type === "income" ? "#065f46" : "#991b1b",
    marginLeft: "12px",
  }),
  actions: { display: "flex", gap: "12px" },
  editBtn: { background: "#10b981", color: "white", padding: "10px 20px", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "600" },
  deleteBtn: { background: "#ef4444", color: "white", padding: "10px 20px", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "600" },
  alert: { padding: "18px", borderRadius: "14px", marginBottom: "25px", fontSize: "17px", fontWeight: "500" },
  title: { fontSize: "36px", fontWeight: "800", color: "#1f2937", textAlign: "center", margin: "30px 0" },
  empty: { textAlign: "center", padding: "60px", background: "#f8fafc", borderRadius: "16px", border: "3px dashed #d1d5db", color: "#6b7280" },
  welcome: { textAlign: "center", padding: "100px 20px", color: "#6b7280" },
};

export default function IncomeExpense({ onChange }) {
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  // const [showBudget, setShowBudget] = useState(false);
  const [transactionType, setTransactionType] = useState("income");
  const [categories, setCategories] = useState([]);
  const [incomes, setIncomes] = useState([]);         // Separate
  const [expenses, setExpenses] = useState([]);       // Separate
  const [formData, setFormData] = useState({ amount: "", source: "", category: "", date: "", note: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("");

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
      return;
    }
    fetchAllData();
  }, [token]);

  const fetchAllData = async () => {
    try {
      const [catsRes, incRes, expRes] = await Promise.all([
        axios.get(`${API_URL}/api/categories/`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/api/income/`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/api/expense/`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      const cats = catsRes.data.categories || [];
      const incList = (incRes.data || []).map(i => ({ ...i, type: "income" }));
      const expList = (expRes.data || []).map(e => ({ ...e, type: "expense" }));

      setCategories(cats);
      setIncomes(incList);
      setExpenses(expList);

      const incTotal = incList.reduce((s, i) => s + parseFloat(i.amount || 0), 0);
      const expTotal = expList.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
      setTotalIncome(incTotal);
      setTotalExpense(expTotal);

      if (onChange) onChange();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!formData.amount || parseFloat(formData.amount) <= 0) return setError("Enter valid amount");
    if (transactionType === "expense" && !formData.category) return setError("Select category");
    if (transactionType === "income" && !formData.source?.trim()) return setError("Enter source");
    if (!formData.date) return setError("Select date");

    const payload = transactionType === "expense"
      ? { amount: +formData.amount, cid: +formData.category, date: formData.date, note: formData.note || "" }
      : { amount: +formData.amount, source: formData.source.trim(), date: formData.date, note: formData.note || "" };

    const endpoint = transactionType;
    const url = editingId ? `${API_URL}/api/${endpoint}/${editingId}/` : `${API_URL}/api/${endpoint}/`;

    try {
      await axios[editingId ? "put" : "post"](url, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setFormData({ amount: "", source: "", category: "", date: "", note: "" });
      setEditingId(null);
      setTransactionType("income");
      await fetchAllData();
    } catch (err) {
      setError(err.response?.data?.detail || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setTransactionType(item.type);
    setFormData({
      amount: item.amount.toString(),
      source: item.type === "income" ? item.source || "" : "",
      category: item.type === "expense" ? (item.category_id || item.cid || "") : "",
      date: item.date,
      note: item.note || "",
    });
    setEditingId(item.id);
    setShowTransactionForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (item) => {
    if (!window.confirm("Delete this item permanently?")) return;
    const endpoint = item.type;
    try {
      await axios.delete(`${API_URL}/api/${endpoint}/${item.id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchAllData();
    } catch (err) {
      setError("Delete failed");
    }
  };

  const getCategoryName = (id) => categories.find(c => c.id === id)?.name || "Unknown";

  return (
    <div style={styles.container}>

      {/* TWO BIG BUTTONS */}
      <div style={{ display: "flex", justifyContent: "center", gap: "40px", flexWrap: "wrap", marginBottom: "60px" }}>
        <button
          onClick={() => setShowTransactionForm(!showTransactionForm)}
          style={{
            ...styles.bigButton,
            ...styles.transactionBtn,
            transform: showTransactionForm ? "translateY(-12px)" : "none",
            boxShadow: showTransactionForm ? "0 25px 50px rgba(102,126,234,0.5)" : "0 12px 35px rgba(0,0,0,0.2)",
          }}
        >
          {showTransactionForm ? "Hide" : "Add"} Transaction
        </button>
      </div>

      {/* UNIFIED FORM */}
      {showTransactionForm && (
        <div>
          {/* <button style={styles.hideBtn} onClick={() => setShowTransactionForm(false)}>
            Hide Form
          </button> */}

          <h2 style={styles.title}>{editingId ? "Edit" : "Add New"} Transaction</h2>
          {error && (
            <div style={{ ...styles.alert, background: "#fee2e2", borderLeft: "6px solid #ef4444", color: "#991b1b" }}>
              {error}
            </div>
          )}

          <form style={styles.form} onSubmit={handleSubmit}>
            <select
              style={{ ...styles.select, background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white", fontWeight: "600" }}
              value={transactionType}
              onChange={(e) => setTransactionType(e.target.value)}
            >
              <option value="income">Income (+)</option>
              <option value="expense">Expense (-)</option>
            </select>

            <input style={styles.input} type="number" step="0.01" placeholder="Amount (₹)" value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />

            {transactionType === "income" ? (
              <input style={styles.input} type="text" placeholder="Source (Salary, etc.)" value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })} required />
            ) : (
              <select style={styles.select} value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })} required>
                <option value="">Select Category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}

            <input style={styles.input} type="date" value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
            <textarea style={styles.textarea} placeholder="Note (optional)" value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })} />

            <div style={{ textAlign: "center" }}>
              <button style={styles.submitBtn} type="submit" disabled={loading}>
                {loading ? "Saving..." : editingId ? "Update" : "Add"} Transaction
              </button>
              {editingId && (
                <button type="button" style={{ ...styles.submitBtn, background: "#6b7280", marginLeft: "15px" }}
                  onClick={() => {
                    setEditingId(null);
                    setFormData({ amount: "", source: "", category: "", date: "", note: "" });
                    setTransactionType("income");
                  }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

    

      {/* INCOME SECTION */}
      <div style={styles.section}>
        <h3 style={{ ...styles.sectionTitle, ...styles.incomeTitle }}>
          Income Records ({incomes.length}) — Total: ₹{totalIncome.toLocaleString("en-IN")}
        </h3>
        {incomes.length === 0 ? (
          <div style={styles.empty}>No income recorded yet.</div>
        ) : (
          incomes.map(item => (
            <div key={`income-${item.id}`} style={styles.item}>
              <div>
                <div style={{ fontSize: "18px", fontWeight: "600" }}>
                  {item.source}
                  <span style={styles.badge("income")}>
                    + ₹{parseFloat(item.amount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div style={{ color: "#6b7280", marginTop: "6px" }}>
                  {new Date(item.date).toLocaleDateString("en-IN", { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  {item.note && ` • ${item.note}`}
                </div>
              </div>
              <div style={styles.actions}>
                <button style={styles.editBtn} onClick={() => handleEdit(item)}>Edit</button>
                <button style={styles.deleteBtn} onClick={() => handleDelete(item)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* EXPENSE SECTION */}
      <div style={styles.section}>
        <h3 style={{ ...styles.sectionTitle, ...styles.expenseTitle }}>
          Expense Records ({expenses.length}) — Total: ₹{totalExpense.toLocaleString("en-IN")}
        </h3>
        {expenses.length === 0 ? (
          <div style={styles.empty}>No expenses recorded yet.</div>
        ) : (
          expenses.map(item => (
            <div key={`expense-${item.id}`} style={styles.item}>
              <div>
                <div style={{ fontSize: "18px", fontWeight: "600" }}>
                  {getCategoryName(item.category_id || item.cid)}
                  <span style={styles.badge("expense")}>
                    − ₹{parseFloat(item.amount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div style={{ color: "#6b7280", marginTop: "6px" }}>
                  {new Date(item.date).toLocaleDateString("en-IN", { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  {item.note && ` • ${item.note}`}
                </div>
              </div>
              <div style={styles.actions}>
                <button style={styles.editBtn} onClick={() => handleEdit(item)}>Edit</button>
                <button style={styles.deleteBtn} onClick={() => handleDelete(item)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}