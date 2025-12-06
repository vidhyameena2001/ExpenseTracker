// Register.js  ← Keep this filename exactly
import axios from "axios";
import { useState } from "react";
import { useLocation } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000";

const styles = { };
Object.assign(styles, {
  container: { minHeight: "100dvh", background: "linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)", display: "flex", flexDirection: "column", fontFamily: "'Segoe UI', Roboto, sans-serif", overflow: "hidden" },
  nav: { background: "rgba(255,255,255,0.95)", padding: "16px 20px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 10, margin: 0,
  flexShrink: 0 },
  navContent: { maxWidth: "420px", margin: "0 auto", display: "flex", justifyContent: "space-around" },
  navLink: { padding: "10px 20px", borderRadius: "12px", fontWeight: "600", color: "#666", textDecoration: "none", transition: "all 0.3s" },
  navLinkActive: { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" },
  page: { flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "20px" },
  card: { background: "white", width: "100%", maxWidth: "420px", borderRadius: "24px", boxShadow: "0 20px 40px rgba(0,0,0,0.15)", overflow: "hidden" },
  header: { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white", padding: "50px 30px", textAlign: "center" },
  title: { margin: 0, fontSize: "34px", fontWeight: "700" },
  subtitle: { margin: "10px 0 0", opacity: 0.9, fontSize: "16px" },
  body: { padding: "40px 35px" },
  input: { width: "100%", padding: "16px 20px", marginBottom: "20px", border: "2px solid #e1e5e9", borderRadius: "14px", fontSize: "16px", outline: "none", transition: "all 0.3s", boxSizing: "border-box" },
  button: { width: "100%", padding: "16px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white", border: "none", borderRadius: "14px", fontSize: "18px", fontWeight: "600", cursor: "pointer", transition: "all 0.3s" },
  error: { backgroundColor: "#ffebee", color: "#c62828", padding: "14px", borderRadius: "12px", marginBottom: "20px", textAlign: "center", fontSize: "15px", whiteSpace: "pre-line" },
  footer: { textAlign: "center", padding: "20px", color: "#666", fontSize: "15px" },
  link: { color: "#667eea", fontWeight: "600", textDecoration: "none" },
});

const validatePassword = (p) => {
  const e = [];
  if (p.length < 8) e.push("• At least 8 characters");
  if (!/[A-Z]/.test(p)) e.push("• One uppercase letter");
  if (!/[a-z]/.test(p)) e.push("• One lowercase letter");
  if (!/\d/.test(p)) e.push("• One number");
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(p)) e.push("• One special character");
  return e;
};

export default function Register() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const isRegisterActive = location.pathname === "/register";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const pwdErrors = validatePassword(formData.password);
    if (pwdErrors.length > 0) return setError("Password too weak:\n" + pwdErrors.join("\n"));

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/register/`, formData);
      alert("Registered successfully! Please login.");
      window.location.href = "/login";
    } catch (err) {
      console.log("Backend error:", err.response?.data); // Debug line
      const data = err.response?.data || {};
      let msg = "Registration failed.";

      if (data.username) msg = "Username already taken";
      else if (data.email) msg = "This email is already registered";
      else if (data.non_field_errors) msg = "Account already exists";

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <nav style={styles.nav}>
        <div style={styles.navContent}>
          <a href="/login" style={{ ...styles.navLink, ...(!isRegisterActive && styles.navLinkActive) }}>Login</a>
          <a href="/register" style={{ ...styles.navLink, ...(isRegisterActive && styles.navLinkActive) }}>Register</a>
        </div>
      </nav>

      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.header}>
            <h1 style={styles.title}>Join Us</h1>
            <p style={styles.subtitle}>Create your account</p>
          </div>

          <div style={styles.body}>
            {error && <div style={styles.error}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <input style={styles.input} type="text" name="username" placeholder="Username" value={formData.username} onChange={handleChange} required />
              <input style={styles.input} type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
              
              <div style={{ position: "relative" }}>
                <input style={styles.input} type={showPassword ? "text" : "password"} name="password" placeholder="Strong password required" value={formData.password} onChange={handleChange} required />
                <span onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#667eea", fontWeight: "600", userSelect: "none" }}>
                  {showPassword ? "Hide" : "Show"}
                </span>
              </div>

              <div style={{ fontSize: "13px", color: "#666", marginBottom: "15px", lineHeight: "1.5" }}>
                Password must contain:<br />• 8+ characters • Upper & lowercase • Number • Special char
              </div>

              <button type="submit" style={styles.button} disabled={loading}>
                {loading ? "Creating Account..." : "Register"}
              </button>
            </form>
          </div>

          <div style={styles.footer}>
            Already have an account? <a href="/login" style={styles.link}>Login here</a>
          </div>
        </div>
      </div>
    </div>
  );
}