// src/components/Categories.js
import axios from "axios";
import { useState, useEffect } from "react";
import {
  PieChart,
  BarChart3,
  TrendingDown,
  DollarSign,
  Activity,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertTriangle,
  Shield,
  TrendingUp,
  Calendar
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

// Reusable Month + Year Picker
const MonthYearPicker = ({ selectedYear, selectedMonth, onChange }) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i);
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    name: new Date(0, i).toLocaleString("default", { month: "long" }),
  }));

  return (
    <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#f1f5f9", padding: "8px 12px", borderRadius: "12px" }}>
        <Calendar size={18} color="#64748b" />
        <select
          value={selectedMonth}
          onChange={(e) => onChange(selectedYear, parseInt(e.target.value))}
          style={{ background: "transparent", border: "none", fontWeight: "600", fontSize: "15px", color: "#1e293b" }}
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
      <select
        value={selectedYear}
        onChange={(e) => onChange(parseInt(e.target.value), selectedMonth)}
        style={{ padding: "10px 14px", border: "2px solid #e5e7eb", borderRadius: "10px", fontSize: "15px", background: "#fff" }}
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

const styles = {
  container: {
    background: "rgba(255,255,255,0.95)",
    borderRadius: "20px",
    padding: "30px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    marginBottom: "30px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "15px",
    marginBottom: "30px",
    paddingBottom: "20px",
    borderBottom: "2px solid #e1e5e9",
    flexWrap: "wrap",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#2d3748",
    margin: 0,
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },
  summaryCard: {
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "white",
    padding: "20px",
    borderRadius: "16px",
    textAlign: "center",
    boxShadow: "0 8px 25px rgba(102, 126, 234, 0.3)",
  },
  summaryValue: {
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "5px",
  },
  summaryLabel: {
    fontSize: "14px",
    opacity: "0.9",
  },
  categoriesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "25px",
    marginBottom: "30px",
  },
  categoryCard: {
    background: "white",
    borderRadius: "16px",
    padding: "25px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
    border: "1px solid #f1f5f9",
    transition: "all 0.3s ease",
  },
  categoryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  categoryTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#2d3748",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  categoryAmount: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#ef4444",
  },
  categoryStats: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "15px",
    marginTop: "15px",
  },
  statItem: {
    textAlign: "center",
    padding: "12px",
    background: "#f8fafc",
    borderRadius: "12px",
  },
  statValue: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1e293b",
  },
  statLabel: {
    fontSize: "12px",
    color: "#64748b",
    marginTop: "4px",
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    marginTop: "15px",
    justifyContent: "flex-end",
  },
  btn: {
    padding: "8px 16px",
    borderRadius: "10px",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    border: "none",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s",
  },
  btnEdit: {
    background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    color: "white",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
  },
  btnDelete: {
    background: "linear-gradient(135deg, #f87171, #ef4444)",
    color: "white",
    boxShadow: "0 4px 12px rgba(248, 113, 113, 0.3)",
  },
  error: {
    background: "#fee2e2",
    color: "#dc2626",
    padding: "15px",
    borderRadius: "12px",
    borderLeft: "4px solid #ef4444",
    marginBottom: "20px",
  },
  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "15px",
    borderRadius: "12px",
    borderLeft: "4px solid #22c55e",
    marginBottom: "20px",
  },
  addButton: {
    position: "fixed",
    bottom: "30px",
    right: "30px",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #4ade80, #22c55e)",
    color: "white",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    boxShadow: "0 10px 30px rgba(34, 197, 94, 0.4)",
    transition: "all 0.3s ease",
    zIndex: 100,
  },
  budgetInfo: {
    marginTop: "18px",
    padding: "16px",
    background: "#f8fafc",
    borderRadius: "14px",
    border: "2px solid #e2e8f0",
  },
  budgetRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  budgetLabel: {
    color: "#64748b",
    fontWeight: "500",
  },
  budgetValue: {
    fontWeight: "600",
    color: "#1e293b",
  },
  remainingPositive: { color: "#16a34a", fontWeight: "700" },
  remainingNegative: { color: "#dc2626", fontWeight: "700" },
  overBudgetBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "#fee2e2",
    color: "#dc2626",
    padding: "8px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "600",
    marginTop: "10px",
    border: "2px solid #fca5a5",
    boxShadow: "0 2px 8px rgba(220, 38, 38, 0.15)",
  },
  noBudgetText: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "14px",
  },
  modalOverlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "white", borderRadius: "20px", padding: "30px", maxWidth: "500px", width: "90%", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.25)" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px", paddingBottom: "15px", borderBottom: "2px solid #e5e7eb" },
  modalTitle: { fontSize: "24px", fontWeight: "700", color: "#1f2937" },
  formGroup: { marginBottom: "20px" },
  label: { display: "block", fontSize: "14px", fontWeight: "600", color: "#374151", marginBottom: "8px" },
  input: { width: "100%", padding: "12px 16px", border: "2px solid #e5e7eb", borderRadius: "12px", fontSize: "16px", transition: "all 0.2s", background: "white" },
  textarea: { width: "100%", padding: "12px 16px", border: "2px solid #e5e7eb", borderRadius: "12px", fontSize: "16px", fontFamily: "inherit", resize: "vertical", minHeight: "100px", transition: "all 0.2s", background: "white" },
  modalActions: { display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "25px", paddingTop: "20px", borderTop: "2px solid #e5e7eb" },
  confirmOverlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000, backdropFilter: "blur(4px)" },
  confirmModal: { background: "white", borderRadius: "20px", padding: "32px", maxWidth: "450px", width: "90%", boxShadow: "0 25px 60px rgba(0,0,0,0.3)", textAlign: "center" },
  confirmIcon: { width: "64px", height: "64px", background: "linear-gradient(135deg, #fee2e2, #fecaca)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "#dc2626" },
  confirmTitle: { fontSize: "24px", fontWeightiagnosis: "700", color: "#1f2937", marginBottom: "12px" },
  confirmMessage: { fontSize: "16px", color: "#4b5563", lineHeight: "1.6", marginBottom: "24px" },
  confirmWarning: { background: "#fef3c7", color: "#92400e", padding: "16px", borderRadius: "12px", borderLeft: "4px solid #f59e0b", marginBottom: "24px", fontSize: "14px" },
  confirmActions: { display: "flex", gap: "16px", justifyContent: "center", marginTop: "24px" },
  confirmBtn: { padding: "12px 24px", borderRadius: "12px", fontWeight: "600", fontSize: "15px", cursor: "pointer", border: "none", display: "flex", alignItems: "center", gap: "8px", transition: "all 0.2s", minWidth: "120px" },
  confirmBtnDanger: { background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "white", boxShadow: "0 4px 14px rgba(239, 68, 68, 0.4)" },
  confirmBtnCancel: { background: "#f3f4f6", color: "#6b7280", border: "2px solid #e5e7eb" },
};

const categoryColors = {
  food: '#ef4444', transport: '#f59e0b', shopping: '#10b981', bills: '#3b82f6',
  entertainment: '#8b5cf6', health: '#06b6d4', education: '#f97316', groceries: '#22c55e',
  other: '#6b7280', 'food & dining': '#ef4444', utilities: '#3b82f6', medical: '#06b6d4',
  travel: '#f59e0b', default: '#6b7280',
};

const getCategoryColor = (name) => {
  if (!name) return categoryColors.default;
  const key = name.toLowerCase().replace(/\s+/g, '').replace(/&/g, '');
  return categoryColors[key] || categoryColors.default;
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount || 0);
};

export default function Categories({ onChange }) {
  const [categories, setCategories] = useState([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [monthName, setMonthName] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const token = localStorage.getItem("access_token");
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  const fetchCategories = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError("");

      const params = `?year=${selectedYear}&month=${selectedMonth}`;
      const res = await axios.get(`${API_URL}/api/categories-with-budget/${params}`, headers);

      const data = res.data;
      setMonthName(data.month_name || new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long' }));

      const categoriesWithSummary = (data.categories || []).map(cat => ({
        id: cat.id,
        category_name: cat.name,
        total_amount: parseFloat(cat.spent || 0),
        transaction_count: cat.transaction_count || 0,
        budget: parseFloat(cat.budget || 0),
        description: cat.description || ""
      }));

      const total = categoriesWithSummary.reduce((sum, cat) => sum + cat.total_amount, 0);
      setCategories(categoriesWithSummary);
      setTotalExpenses(total);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to load categories for this month");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [selectedYear, selectedMonth, token]);

  const handleSaveCategory = async () => {
    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
      };

      if (editingCategory) {
        await axios.put(`${API_URL}/api/categories/${editingCategory.id}/`, payload, headers);
        setSuccess("Category updated successfully!");
      } else {
        await axios.post(`${API_URL}/api/categories/`, payload, headers);
        setSuccess("Category created successfully!");
      }

      setShowModal(false);
      setEditingCategory(null);
      setFormData({ name: "", description: "" });
      await fetchCategories();
      if (onChange) onChange();
    } catch (err) {
      setError(err.response?.data?.name?.[0] || "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = (id, name) => {
    setCategoryToDelete({ id, name });
    setShowConfirmModal(true);
  };

  const confirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      setDeletingId(categoryToDelete.id);
      await axios.delete(`${API_URL}/api/categories/${categoryToDelete.id}/`, headers);
      setSuccess("Category deleted successfully!");
      await fetchCategories();
      if (onChange) onChange();
    } catch (err) {
      setError(err.response?.data?.error || "Cannot delete: has expenses");
    } finally {
      setDeletingId(null);
      setShowConfirmModal(false);
      setCategoryToDelete(null);
    }
  };

  const handleEditCategory = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.category_name || "",
      description: cat.description || "",
    });
    setShowModal(true);
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "" });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <PieChart size={32} />
          <h2 style={styles.title}>Expense Categories</h2>
        </div>
        <div style={{ textAlign: "center", padding: "80px", color: "#64748b" }}>
          <Activity className="animate-spin" size={48} />
          <p style={{ marginTop: "20px", fontSize: "18px" }}>Loading {monthName} {selectedYear} data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <PieChart size={32} />
            <div>
              <h2 style={styles.title}>Expense Categories</h2>
              <p style={{ margin: "8px 0 0", color: "#64748b", fontSize: "16px" }}>
                <strong>{monthName} {selectedYear}</strong> • Monthly spending vs budget
              </p>
            </div>
          </div>

          <MonthYearPicker
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onChange={(y, m) => {
              setSelectedYear(y);
              setSelectedMonth(m);
            }}
          />
        </div>

        {success && <div style={styles.success}>{success}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.summaryGrid}>
          <div style={styles.summaryCard}>
            <DollarSign size={24} />
            <div style={styles.summaryValue}>{formatCurrency(totalExpenses)}</div>
            <div style={styles.summaryLabel}>Total Spent ({monthName})</div>
          </div>
          <div style={styles.summaryCard}>
            <BarChart3 size={24} />
            <div style={styles.summaryValue}>{categories.length}</div>
            <div style={styles.summaryLabel}>Active Categories</div>
          </div>
          <div style={styles.summaryCard}>
            <TrendingUp size={24} />
            <div style={styles.summaryValue}>
              {categories.filter(c => c.budget > 0).length}
            </div>
            <div style={styles.summaryLabel}>With Budget</div>
          </div>
        </div>

        <div style={styles.categoriesGrid}>
          {categories.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px", color: "#94a3b8" }}>
              <TrendingDown size={64} style={{ opacity: 0.5, marginBottom: "20px" }} />
              <h3>No expenses or budgets yet for {monthName} {selectedYear}</h3>
            </div>
          ) : (
            categories.map((category) => {
              const color = getCategoryColor(category.category_name);
              const spent = category.total_amount;
              const budget = category.budget || 0;
              const remaining = budget - spent;
              const isOverBudget = spent > budget && budget > 0;
              const budgetUsedPercent = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;

              return (
                <div
                  key={category.id}
                  style={{
                    ...styles.categoryCard,
                    background: spent === 0 ? "#f8fafc" : `linear-gradient(135deg, ${color}20, ${color}10)`,
                    borderLeft: `6px solid ${isOverBudget ? '#dc2626' : color}`,
                  }}
                >
                  <div style={styles.categoryHeader}>
                    <div style={styles.categoryTitle}>
                      <div style={{
                        width: "12px", height: "12px", borderRadius: "50%",
                        backgroundColor: isOverBudget ? '#dc2626' : color,
                        marginRight: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                      }} />
                      {category.category_name}
                    </div>
                    <div style={styles.categoryAmount}>{formatCurrency(spent)}</div>
                  </div>

                  <div style={styles.budgetInfo}>
                    {budget > 0 ? (
                      <>
                        <div style={styles.budgetRow}>
                          <span style={styles.budgetLabel}>Spent / Budget</span>
                          <span style={styles.budgetValue}>
                            {formatCurrency(spent)} / {formatCurrency(budget)}
                          </span>
                        </div>
                        <div style={styles.budgetRow}>
                          <span style={styles.budgetLabel}>Remaining</span>
                          <span style={{
                            ...styles.budgetValue,
                            ...(isOverBudget ? styles.remainingNegative : styles.remainingPositive)
                          }}>
                            {formatCurrency(Math.abs(remaining))} {isOverBudget && "(Over)"}
                          </span>
                        </div>
                        {isOverBudget && (
                          <div style={styles.overBudgetBadge}>
                            <AlertTriangle size={16} /> Over Budget!
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={styles.noBudgetText}>
                        <TrendingUp size={16} style={{ display: "inline", marginRight: "6px" }} />
                        No budget set for this month
                      </div>
                    )}
                  </div>

                  <div style={styles.categoryStats}>
                    <div style={styles.statItem}>
                      <div style={styles.statValue}>{category.transaction_count}</div>
                      <div style={styles.statLabel}>Transactions</div>
                    </div>
                    <div style={styles.statItem}>
                      <div style={{
                        ...styles.statValue,
                        color: budget > 0
                          ? (budgetUsedPercent >= 100 ? '#dc2626' : budgetUsedPercent > 80 ? '#f59e0b' : '#16a34a')
                          : '#6b7280'
                      }}>
                        {budget > 0 ? `${budgetUsedPercent}%` : "—"}
                      </div>
                      <div style={styles.statLabel}>Budget Used</div>
                    </div>
                  </div>

                  <div style={styles.actionButtons}>
                    <button onClick={() => handleEditCategory(category)} style={{ ...styles.btn, ...styles.btnEdit }}>
                      <Edit2 size={16} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category.id, category.category_name)}
                      disabled={deletingId === category.id}
                      style={{ ...styles.btn, ...styles.btnDelete, opacity: deletingId === category.id ? 0.7 : 1 }}
                    >
                      {deletingId === category.id ? "Deleting..." : <><Trash2 size={16} /> Delete</>}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <button onClick={handleAddCategory} style={styles.addButton}>
        <Plus size={28} />
      </button>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editingCategory ? "Edit Category" : "Add New Category"}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280" }}>
                <X size={24} />
              </button>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Category Name *</label>
              <input
                type="text"
                placeholder="e.g., Food & Dining"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description (Optional)</label>
              <textarea
                placeholder="Brief description..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                style={styles.textarea}
              />
            </div>

            <div style={styles.modalActions}>
              <button onClick={() => setShowModal(false)} style={{ ...styles.btn, background: "#f3f4f6", color: "#6b7280", border: "2px solid #e5e7eb" }}>
                Cancel
              </button>
              <button
                onClick={handleSaveCategory}
                disabled={!formData.name.trim() || saving}
                style={{ ...styles.btn, background: "linear-gradient(135deg, #4ade80, #22c55e)", color: "white" }}
              >
                {saving ? "Saving..." : (editingCategory ? "Update" : "Create")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showConfirmModal && categoryToDelete && (
        <div style={styles.confirmOverlay} onClick={() => setShowConfirmModal(false)}>
          <div style={styles.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={styles.confirmIcon}><AlertTriangle size={32} /></div>
            <h3 style={styles.confirmTitle}>Delete Category?</h3>
            <p style={{ fontWeight: "600", color: "#dc2626", background: "#fee2e2", padding: "4px 8px", borderRadius: "6px", display: "inline-block", fontSize: "14px" }}>
              "{categoryToDelete.name}"
            </p>
            <p style={styles.confirmMessage}>
              This action cannot be undone. Existing expenses will lose their category.
            </p>
            <div style={styles.confirmWarning}>
              <Shield size={16} style={{ display: "inline", verticalAlign: "middle", marginRight: "8px" }} />
              <strong>Warning:</strong> Deletion blocked if expenses exist.
            </div>
            <div style={styles.confirmActions}>
              <button onClick={() => setShowConfirmModal(false)} style={{ ...styles.confirmBtn, ...styles.confirmBtnCancel }}>
                Cancel
              </button>
              <button onClick={confirmDeleteCategory} style={{ ...styles.confirmBtn, ...styles.confirmBtnDanger }}>
                {deletingId ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}