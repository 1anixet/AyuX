// MediLink - Top Navigation Bar Component
import { useState } from "react";
import { Bell, LogOut, ChevronDown } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function TopNav({ onLogout }) {
  const { state } = useApp();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const activeEntity =
    state.role === "doctor"
      ? state.currentDoctor
      : state.role === "patient"
      ? state.currentPatient
      : { name: "MediLink Pharmacy", avatar: "PH" };

  const initials =
    state.role === "doctor"   ? state.currentDoctor.avatar
    : state.role === "patient" ? state.currentPatient.avatar
    : "PH";

  const displayName = state.loggedInUser?.name || activeEntity.name;

  return (
    <nav className="topnav">
      {/* Logo */}
      <a className="topnav-logo" href="#">
        <div className="topnav-logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <span className="topnav-logo-text">MediLink</span>
      </a>

      <div className="topnav-spacer" />

      {/* Notifications */}
      <button id="topnav-notifications" className="btn btn-ghost btn-icon" aria-label="Notifications" style={{ position: "relative" }}>
        <Bell size={18} color="var(--text-secondary)" />
        <span style={{ position:"absolute", top:6, right:6, width:6, height:6, borderRadius:"50%", background:"var(--teal-500)" }} />
      </button>

      {/* User Menu */}
      <div style={{ position: "relative" }}>
        <button
          id="topnav-user-menu"
          onClick={() => setShowUserMenu(!showUserMenu)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "5px 10px 5px 5px",
            cursor: "pointer",
            transition: "var(--transition)",
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(13,148,136,0.3)"}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border)"}
          aria-expanded={showUserMenu}
          aria-label="User menu"
        >
          <div className="topnav-avatar" style={{ width: 30, height: 30, fontSize: "0.68rem" }}>
            {initials}
          </div>
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {displayName.split(" ").slice(0,2).join(" ")}
          </span>
          <ChevronDown size={13} color="var(--text-muted)" style={{ transform: showUserMenu ? "rotate(180deg)" : "none", transition: "var(--transition)" }} />
        </button>

        {/* Dropdown */}
        {showUserMenu && (
          <>
            <div
              style={{ position: "fixed", inset: 0, zIndex: 199 }}
              onClick={() => setShowUserMenu(false)}
            />
            <div style={{
              position: "absolute",
              top: "calc(100% + 8px)",
              right: 0,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: 6,
              minWidth: 200,
              boxShadow: "var(--shadow-lg)",
              zIndex: 200,
              animation: "slideUp 0.15s ease",
            }}>
              {/* User info */}
              <div style={{
                padding: "10px 12px",
                borderBottom: "1px solid var(--border)",
                marginBottom: 4,
              }}>
                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {displayName}
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>
                  {state.role === "doctor"   ? state.currentDoctor.specialization
                  : state.role === "patient" ? state.currentPatient.id
                  : "Pharmacy Hub"}
                </div>
              </div>

              {/* Logout */}
              <button
                id="logout-btn"
                onClick={() => { setShowUserMenu(false); onLogout && onLogout(); }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  width: "100%",
                  padding: "9px 12px",
                  background: "transparent",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  color: "var(--rose-500)",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  fontFamily: "var(--font-body)",
                  transition: "var(--transition)",
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(244,63,94,0.08)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
