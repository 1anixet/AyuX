// MediLink - Doctor Portal Sidebar
import {
  LayoutDashboard, Users, FilePlus, FileText,
  Microscope, Star, AlertCircle
} from "lucide-react";
import { useApp } from "../../context/AppContext";

const navItems = [
  { id: "overview",      label: "Overview",           icon: LayoutDashboard },
  { id: "patients",      label: "Patients",            icon: Users },
  { id: "prescriptions", label: "New Prescription",    icon: FilePlus },
  { id: "timeline",      label: "Treatment Timeline",  icon: FileText },
  { id: "reports",       label: "Lab Reports",         icon: Microscope },
  { id: "credits",       label: "Health Credits",      icon: Star },
];

export default function DoctorSidebar({ activeTab, setTab }) {
  const { state } = useApp();
  const doc = state.currentDoctor;

  const emergencyCount = state.orders.filter(
    (o) => o.isEmergency && !["delivered","completed"].includes(o.status)
  ).length;

  return (
    <aside className="sidebar" aria-label="Doctor portal navigation">
      {/* Doctor Profile Card */}
      <div
        className="card"
        style={{ marginBottom: 8, padding: "14px 12px", position: "relative" }}
      >
        <div className="flex items-center gap-3">
          <div style={{
            width: 40, height: 40, borderRadius: "var(--radius-md)",
            background: "var(--grad-brand)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, color: "white", fontSize: "0.8rem", flexShrink: 0,
          }}>
            {doc.avatar}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: "0.82rem", fontWeight: 700,
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {doc.name}
            </div>
            <div className="text-xs">{doc.specialization}</div>
          </div>
        </div>
        <div className="text-xs mt-1" style={{ color: "var(--text-muted)", fontSize: "0.65rem" }}>
          {doc.hospital}
        </div>
      </div>

      {/* Credits mini badge */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 12px", background: "rgba(245,158,11,0.07)",
        borderRadius: "var(--radius-md)", border: "1px solid rgba(245,158,11,0.15)",
        marginBottom: 8,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.75rem", color: "var(--amber-400)", fontWeight: 600 }}>
          <Star size={13} />
          Gold Level
        </div>
        <span style={{ fontWeight: 800, color: "var(--text-primary)", fontSize: "0.9rem" }}>
          {doc.credits.toLocaleString()} pts
        </span>
      </div>

      <div className="sidebar-section-label">Navigation</div>
      {navItems.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          id={`doc-nav-${id}`}
          className={`sidebar-item ${activeTab === id ? "active" : ""}`}
          onClick={() => setTab(id)}
          aria-current={activeTab === id ? "page" : undefined}
        >
          <Icon size={17} />
          {label}
        </button>
      ))}

      {emergencyCount > 0 && (
        <>
          <div className="sidebar-section-label" style={{ marginTop: 8, color: "var(--rose-500)" }}>
            Alerts
          </div>
          <div className="sidebar-item" style={{ color: "var(--rose-500)", cursor: "default" }}>
            <AlertCircle size={17} />
            Emergency Orders
            <span className="sidebar-badge emergency">{emergencyCount}</span>
          </div>
        </>
      )}
    </aside>
  );
}
