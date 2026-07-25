// MediLink - Global Notification Toast (Enhanced)
import { useEffect } from "react";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useApp } from "../context/AppContext";

const configs = {
  success: { icon: CheckCircle, color: "var(--emerald-500)" },
  error:   { icon: XCircle,     color: "var(--rose-500)" },
  info:    { icon: Info,        color: "var(--indigo-400)" },
  warning: { icon: AlertTriangle, color: "var(--amber-400)" },
};

export default function Notification() {
  const { state, dispatch } = useApp();
  const n = state.notification;

  if (!n) return null;

  const cfg = configs[n.type] || configs.info;
  const Icon = cfg.icon;

  return (
    <div
      className={`notification ${n.type}`}
      role="alert"
      aria-live="polite"
      style={{
        boxShadow: `0 0 0 1px ${cfg.color}22, var(--shadow-lg)`,
      }}
    >
      <Icon size={18} color={cfg.color} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, fontSize: "0.875rem", color: "var(--text-primary)", lineHeight: 1.4 }}>
        {n.message}
      </span>
      <button
        className="btn btn-ghost btn-icon btn-sm"
        onClick={() => dispatch({ type: "HIDE_NOTIFICATION" })}
        aria-label="Dismiss"
        style={{ flexShrink: 0 }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
