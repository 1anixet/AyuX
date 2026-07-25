import { useState, useRef } from "react";
import api from "./api";
import {
  Stethoscope, User, Building2, Eye, EyeOff,
  Check, ArrowRight, Shield, Zap, Lock
} from "lucide-react";
import "./login.css";

// Demo user credentials for all 3 roles
const ROLE_CONFIG = {
  doctor: {
    label: "Doctor",
    icon: Stethoscope,
    gradient: "linear-gradient(135deg,#0d9488,#0f766e)",
    glow: "rgba(13,148,136,0.35)",
    bg: "rgba(13,148,136,0.12)",
    color: "#2dd4bf",
    description: "Access patient records, issue prescriptions, and manage health credits",
    users: [
      { id: "DOC001", name: "Dr. Priya Sharma",  specialization: "General Physician", email: "doc001@medilink.in", password: "doctor123", avatar: "PS" },
    ],
  },
  patient: {
    label: "Patient",
    icon: User,
    gradient: "linear-gradient(135deg,#6366f1,#4f46e5)",
    glow: "rgba(99,102,241,0.35)",
    bg: "rgba(99,102,241,0.12)",
    color: "#818cf8",
    description: "View your prescriptions, order medicines, and track deliveries",
    users: [
      { id: "PAT001", name: "Rohan Verma",  mobile: "9876543210", password: "patient123", avatar: "RV" },
    ],
  },
  pharmacy: {
    label: "Pharmacy",
    icon: Building2,
    gradient: "linear-gradient(135deg,#10b981,#059669)",
    glow: "rgba(16,185,129,0.35)",
    bg: "rgba(16,185,129,0.12)",
    color: "#34d399",
    description: "Manage order queue, dispatch medicines, and fulfill prescriptions",
    users: [
      { id: "PH001", name: "MediLink Pharmacy", code: "PH001", password: "pharma123", avatar: "PH" },
    ],
  },
  admin: {
    label: "Admin",
    icon: Shield,
    gradient: "linear-gradient(135deg,#eab308,#ca8a04)",
    glow: "rgba(234,179,8,0.35)",
    bg: "rgba(234,179,8,0.12)",
    color: "#facc15",
    description: "Manage platform operations, verify doctors, and monitor inventory",
    users: [
      { id: "ADM001", name: "System Admin", code: "admin", password: "admin123", avatar: "SA" },
    ],
  },
};

const FEATURES = [
  { icon: "🔒", label: "End-to-end encrypted medical records", color: "#0d9488", bg: "rgba(13,148,136,0.12)" },
  { icon: "⚡", label: "Real-time prescription & delivery updates", color: "#6366f1", bg: "rgba(99,102,241,0.12)" },
  { icon: "🏥", label: "Unified ecosystem — Doctor, Patient, Pharmacy", color: "#10b981", bg: "rgba(16,185,129,0.12)" },
  { icon: "💊", label: "1-click medicine ordering with home delivery",  color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
];

export default function LoginPage({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState("doctor");
  const [identifier, setIdentifier]     = useState("doc001@medilink.in");
  const [password, setPassword]         = useState("doctor123");
  const [showPass, setShowPass]         = useState(false);
  const [error, setError]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [shaking, setShaking]           = useState(false);
  const formRef = useRef(null);

  const config = ROLE_CONFIG[selectedRole];

  function switchRole(role) {
    setSelectedRole(role);
    setError("");
    const user = ROLE_CONFIG[role].users[0];
    const idField = role === "doctor" ? user.email
                  : role === "patient" ? user.mobile
                  : user.code;
    setIdentifier(idField);
    setPassword(user.password);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        identifier,
        password,
        role: selectedRole
      });
      
      const { token, ...userData } = response.data;
      localStorage.setItem('ayux_token', token);
      
      setLoading(false);
      onLogin(selectedRole, userData);
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || "Invalid credentials or server error.");
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  }

  const identifierLabel =
    selectedRole === "doctor"   ? "Email Address"
    : selectedRole === "patient" ? "Mobile Number"
    : selectedRole === "pharmacy" ? "Pharmacy Code"
    : "Admin ID";

  const identifierPlaceholder =
    selectedRole === "doctor"   ? "e.g. doc001@medilink.in"
    : selectedRole === "patient" ? "e.g. 9876543210"
    : selectedRole === "pharmacy" ? "e.g. PH001"
    : "e.g. admin";

  return (
    <div className="login-page">
      {/* ── LEFT PANEL ─────────────────────────────── */}
      <div className="login-left">
        {/* Brand */}
        <div className="login-brand">
          <div className="login-brand-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <span className="login-brand-name">MediLink</span>
        </div>

        {/* Headline */}
        <h1 className="login-headline">
          Healthcare,<br />
          <span>Connected.</span>
        </h1>
        <p className="login-sub">
          One unified platform for Doctors, Patients, and Pharmacies — digitizing every step of the treatment journey.
        </p>

        {/* Features */}
        <div className="login-features">
          {FEATURES.map((f) => (
            <div className="login-feature" key={f.label}>
              <div className="login-feature-dot" style={{ background: f.bg }}>
                <span style={{ fontSize: "1rem" }}>{f.icon}</span>
              </div>
              <span>{f.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────── */}
      <div className="login-right">
        <div className={`login-card ${shaking ? "shake" : ""}`} ref={formRef}>
          {/* Card Title */}
          <div className="login-card-title">Sign in to MediLink</div>
          <div className="login-card-sub">Choose your role to continue</div>

          {/* Role Selection */}
          <div className="role-grid" role="group" aria-label="Select portal role">
            {Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
              const Icon = cfg.icon;
              const isActive = selectedRole === key;
              return (
                <div
                  key={key}
                  id={`role-select-${key}`}
                  className={`role-select-card ${isActive ? "selected" : ""}`}
                  onClick={() => switchRole(key)}
                  role="radio"
                  aria-checked={isActive}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && switchRole(key)}
                >
                  <div className="role-check">
                    <Check size={10} color="white" />
                  </div>
                  <div className="role-icon-wrap" style={{
                    background: isActive ? cfg.gradient : "var(--bg-card)",
                    boxShadow: isActive ? `0 4px 16px ${cfg.glow}` : "none",
                  }}>
                    <Icon size={22} color={isActive ? "white" : cfg.color} />
                  </div>
                  <span className="role-select-label">{cfg.label}</span>
                </div>
              );
            })}
          </div>

          {/* Role Description */}
          <div style={{
            padding: "10px 14px",
            background: config.bg,
            border: `1px solid ${config.color}33`,
            borderRadius: "var(--radius-md)",
            fontSize: "0.8rem",
            color: "var(--text-secondary)",
            marginBottom: 20,
            lineHeight: 1.5,
          }}>
            <span style={{ color: config.color, fontWeight: 700 }}>
              <config.icon size={12} style={{ display:"inline", marginRight:5, verticalAlign:"middle" }} />
              {config.label} Portal
            </span>{" "}
            — {config.description}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form form-animate" key={selectedRole}>
            {/* Quick Fill removed as requested - auto-filling instead */}


            {/* Identifier */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="login-identifier">{identifierLabel}</label>
              <div className="input-icon-wrapper">
                <span className="input-icon">
                  {selectedRole === "doctor"   ? <Stethoscope size={15} /> :
                   selectedRole === "patient"  ? <User size={15} /> :
                   selectedRole === "pharmacy" ? <Building2 size={15} /> :
                   <Shield size={15} />}
                </span>
                <input
                  id="login-identifier"
                  className="form-input"
                  type={selectedRole === "patient" ? "tel" : "text"}
                  placeholder={identifierPlaceholder}
                  value={identifier}
                  onChange={(e) => { setIdentifier(e.target.value); setError(""); }}
                  required
                  autoComplete="username"
                  style={{ paddingLeft: 40 }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group" style={{ marginBottom: 0, position:"relative" }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)", pointerEvents:"none" }}>
                  <Lock size={15} />
                </span>
                <input
                  id="login-password"
                  className="form-input"
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  required
                  autoComplete="current-password"
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                />
                <button
                  type="button"
                  id="toggle-password"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
                    background:"none", border:"none", cursor:"pointer", color:"var(--text-muted)",
                    padding:4, display:"flex", alignItems:"center",
                  }}
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding: "9px 13px",
                background: "rgba(244,63,94,0.08)",
                border: "1px solid rgba(244,63,94,0.25)",
                borderRadius: "var(--radius-md)",
                fontSize: "0.82rem",
                color: "var(--rose-500)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}>
                <Shield size={14} />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              className="login-btn"
              disabled={loading}
              style={{ background: loading ? "var(--bg-card-hover)" : config.gradient }}
            >
              {loading ? (
                <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                  <span style={{
                    width:16, height:16, border:"2px solid rgba(255,255,255,0.3)",
                    borderTopColor:"white", borderRadius:"50%",
                    animation:"spin 0.7s linear infinite", display:"inline-block",
                  }} />
                  Signing in…
                </span>
              ) : (
                <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                  Sign in as {config.label}
                  <ArrowRight size={17} />
                </span>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div style={{ textAlign:"center", marginTop:20, fontSize:"0.72rem", color:"var(--text-muted)" }}>
            <Lock size={11} style={{ display:"inline", marginRight:4, verticalAlign:"middle" }} />
            All data is demo/mock data · MediLink v1.0
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
