// MediLink - Patient Portal Sidebar
import {
  LayoutDashboard, FileText, ShoppingBag, Truck, Bell,
  Microscope
} from "lucide-react";
import { useApp } from "../../context/AppContext";

const navItems = [
  { id: "dashboard",     label: "My Dashboard",    icon: LayoutDashboard },
  { id: "prescriptions", label: "Prescriptions",   icon: FileText },
  { id: "orders",        label: "My Orders",       icon: ShoppingBag },
  { id: "tracking",      label: "Track Delivery",  icon: Truck },
  { id: "reports",       label: "Lab Reports",     icon: Microscope },
  { id: "reminders",     label: "Reminders",       icon: Bell },
];

export default function PatientSidebar({ activeTab, setTab }) {
  const { state } = useApp();
  const p = state.currentPatient;

  const activeOrders = state.orders.filter(
    (o) => o.patientId === p.id && o.status !== "delivered" && o.status !== "completed"
  ).length;

  const activeRx = state.prescriptions.filter(
    (rx) => rx.patientId === p.id && rx.status === "active"
  ).length;

  return (
    <aside className="sidebar" aria-label="Patient portal navigation">
      {/* Patient Card */}
      <div
        className="card"
        style={{ marginBottom: 8, padding: "14px 12px", position: "relative" }}
      >
        <div className="flex items-center gap-3">
          <div style={{ position: "relative" }}>
            <div className="avatar avatar-md">{p.avatar}</div>
            {activeRx > 0 && (
              <div style={{
                position: "absolute", bottom: 0, right: 0,
                width: 10, height: 10, borderRadius: "50%",
                background: "var(--emerald-500)", border: "2px solid var(--bg-secondary)",
              }} />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {p.name}
            </div>
            <div className="text-xs">{p.id}</div>
          </div>
        </div>
        {p.conditions.length > 0 && (
          <div className="flex gap-1 mt-2" style={{ flexWrap: "wrap" }}>
            {p.conditions.map((c) => (
              <span key={c} className="condition-tag" style={{ fontSize: "0.62rem" }}>{c}</span>
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-section-label">My Health</div>
      {navItems.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          id={`pat-nav-${id}`}
          className={`sidebar-item ${activeTab === id ? "active" : ""}`}
          onClick={() => setTab(id)}
          aria-current={activeTab === id ? "page" : undefined}
        >
          <Icon size={17} />
          {label}
          {id === "orders" && activeOrders > 0 && (
            <span className="sidebar-badge">{activeOrders}</span>
          )}
        </button>
      ))}
    </aside>
  );
}
