// MediLink - Pharmacy Portal — Full Page
import { useState } from "react";
import {
  Building2, Package, Truck, CheckCircle, AlertCircle, Clock, MapPin,
  ArrowRight, LayoutDashboard, ClipboardList
} from "lucide-react";
import { useApp } from "../../context/AppContext";

const STATUS_TRANSITIONS = {
  ordered:    { next: "processing", label: "Start Processing", icon: Package },
  processing: { next: "dispatched", label: "Mark Dispatched",  icon: Truck },
  dispatched: { next: "delivered",  label: "Mark Delivered",   icon: CheckCircle },
  delivered:  { next: null,         label: "Completed",        icon: CheckCircle },
};

function PharmacySidebar({ activeTab, setTab, pendingCount, emergencyCount }) {
  return (
    <aside className="sidebar" aria-label="Pharmacy portal navigation">
      <div className="card" style={{ marginBottom: 8, padding: "14px 12px" }}>
        <div className="flex items-center gap-3">
          <div style={{
            width: 44, height: 44, borderRadius: "var(--radius-md)",
            background: "linear-gradient(135deg,#0d9488,#4f46e5)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Building2 size={22} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>MediLink Pharmacy</div>
            <div className="text-xs">Central Fulfillment Hub</div>
          </div>
        </div>
      </div>

      <div className="sidebar-section-label">Operations</div>
      {[
        { id: "overview",  label: "Overview",      icon: LayoutDashboard },
        { id: "queue",     label: "Order Queue",   icon: ClipboardList },
      ].map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          id={`ph-nav-${id}`}
          className={`sidebar-item ${activeTab === id ? "active" : ""}`}
          onClick={() => setTab(id)}
        >
          <Icon size={17} />
          {label}
          {id === "queue" && pendingCount > 0 && <span className="sidebar-badge">{pendingCount}</span>}
          {id === "queue" && emergencyCount > 0 && <span className="sidebar-badge emergency" style={{ marginLeft: 4 }}>⚡{emergencyCount}</span>}
        </button>
      ))}
    </aside>
  );
}

export default function PharmacyPortal() {
  const { state, dispatch, notify } = useApp();
  const [activeTab, setActiveTab] = useState("queue");
  const [filterStatus, setFilterStatus] = useState("all");

  const allOrders = [...state.orders].sort((a, b) => {
    // Emergency first, then by date
    if (a.isEmergency && !b.isEmergency) return -1;
    if (!a.isEmergency && b.isEmergency) return 1;
    return new Date(b.orderedAt) - new Date(a.orderedAt);
  });

  const filtered = allOrders.filter(
    (o) => filterStatus === "all" || o.status === filterStatus
  );

  const pendingOrders = allOrders.filter((o) => !["delivered","completed"].includes(o.status));
  const emergencyOrders = allOrders.filter((o) => o.isEmergency && !["delivered","completed"].includes(o.status));

  function advanceStatus(order) {
    const transition = STATUS_TRANSITIONS[order.status];
    if (!transition || !transition.next) return;

    const now = new Date().toLocaleString("en-IN", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" });
    const newTimeline = [
      ...(order.timeline || []),
      {
        status: transition.next,
        label: transition.next === "processing" ? "Pharmacy Processing"
              : transition.next === "dispatched" ? "Out for Delivery"
              : "Delivered",
        time: now,
      },
    ];

    dispatch({
      type: "UPDATE_ORDER",
      payload: {
        id: order.id,
        status: transition.next,
        updatedAt: new Date().toISOString(),
        timeline: newTimeline,
      },
    });

    // If prescription is single-use and being delivered, lock it
    if (transition.next === "delivered") {
      const rx = state.prescriptions.find((r) => r.id === order.prescriptionId);
      if (rx?.singleUse) {
        dispatch({
          type: "UPDATE_PRESCRIPTION",
          payload: { id: rx.id, status: "completed" },
        });
      } else if (rx) {
        dispatch({
          type: "UPDATE_PRESCRIPTION",
          payload: { id: rx.id, status: "delivered" },
        });
      }
    }

    notify(`✅ Order ${order.id} updated to "${transition.next}"`, "success");
  }

  // Overview stats
  const stats = [
    { label: "Total Orders",    value: allOrders.length,              color: "#0d9488", bg: "rgba(13,148,136,0.12)", icon: ClipboardList },
    { label: "Pending",         value: pendingOrders.length,          color: "#6366f1", bg: "rgba(99,102,241,0.12)", icon: Clock },
    { label: "Delivered Today", value: allOrders.filter(o=>o.status==="delivered").length, color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: CheckCircle },
    { label: "Emergency",       value: emergencyOrders.length,        color: "#f43f5e", bg: "rgba(244,63,94,0.12)",  icon: AlertCircle },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", minHeight: "calc(100vh - 64px)" }}>
      <PharmacySidebar
        activeTab={activeTab}
        setTab={setActiveTab}
        pendingCount={pendingOrders.length}
        emergencyCount={emergencyOrders.length}
      />

      <div className="main-content">
        {activeTab === "overview" ? (
          <div>
            <div className="page-header">
              <h1 className="page-title">Pharmacy Overview</h1>
              <p className="page-subtitle">Real-time fulfillment dashboard</p>
            </div>
            <div className="grid-4 mb-4">
              {stats.map((s) => (
                <div className="stat-card" key={s.label}>
                  <div className="stat-icon" style={{ background: s.bg }}>
                    <s.icon size={22} color={s.color} />
                  </div>
                  <div>
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-value">{s.value}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="section-title mb-4">
                <Clock size={17} color="var(--indigo-400)" />
                Pending Orders
              </div>
              {pendingOrders.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <CheckCircle size={32} color="var(--emerald-500)" />
                  <p style={{ fontWeight: 700, fontSize: "1rem" }}>All caught up!</p>
                  <p className="text-xs">No pending orders at this time</p>
                </div>
              ) : (
                pendingOrders.map((order) => {
                  const patient = state.patients.find((p) => p.id === order.patientId);
                  return (
                    <div key={order.id} style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "12px", background: "var(--bg-input)", borderRadius: "var(--radius-md)",
                      border: `1px solid ${order.isEmergency ? "rgba(244,63,94,0.3)" : "var(--border-card)"}`,
                      marginBottom: 8,
                    }}>
                      {order.isEmergency && <AlertCircle size={16} color="var(--rose-500)" />}
                      <div className="avatar avatar-sm">{patient?.avatar}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{order.id} · {patient?.name}</div>
                        <div className="text-xs">{order.totalItems} items</div>
                      </div>
                      <span className={`pill pill-${order.status === "processing" ? "processing" : "active"}`}>{order.status}</span>
                      <button className="btn btn-primary btn-sm" onClick={() => { setActiveTab("queue"); }}>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="page-header">
              <h1 className="page-title">Order Queue</h1>
              <p className="page-subtitle">Process and fulfill incoming prescription orders</p>
            </div>

            {/* Filter */}
            <div className="flex gap-2 mb-4">
              {["all","ordered","processing","dispatched","delivered"].map((s) => (
                <button
                  key={s}
                  className={`btn btn-sm ${filterStatus === s ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setFilterStatus(s)}
                  id={`filter-${s}`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
              <div style={{ flex: 1 }} />
              <div className="text-xs" style={{ alignSelf: "center" }}>
                {filtered.length} order{filtered.length !== 1 ? "s" : ""}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Package size={24} /></div>
                <p style={{ fontWeight: 600 }}>No orders in this filter</p>
              </div>
            ) : (
              filtered.map((order) => {
                const patient = state.patients.find((p) => p.id === order.patientId);
                const rx = state.prescriptions.find((r) => r.id === order.prescriptionId);
                const transition = STATUS_TRANSITIONS[order.status];

                return (
                  <div key={order.id} className="card mb-4" style={{
                    borderLeft: order.isEmergency ? "3px solid var(--rose-500)" : undefined,
                  }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div style={{
                          width: 48, height: 48, borderRadius: "var(--radius-md)",
                          background: order.isEmergency ? "rgba(244,63,94,0.12)" : "rgba(13,148,136,0.1)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {order.isEmergency
                            ? <AlertCircle size={22} color="var(--rose-500)" />
                            : <Package size={22} color="var(--teal-400)" />
                          }
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.95rem" }}>
                            {order.id}
                            {order.isEmergency && <span className="pill pill-emergency" style={{ marginLeft: 8 }}>EMERGENCY</span>}
                          </div>
                          <div className="text-xs">
                            {new Date(order.orderedAt).toLocaleString("en-IN", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })}
                          </div>
                        </div>
                      </div>
                      <span className={`pill pill-${order.status === "processing" ? "processing" : order.status === "dispatched" ? "ordered" : order.status === "delivered" ? "delivered" : "active"}`}>
                        {order.status}
                      </span>
                    </div>

                    <div className="grid-2 gap-3 mb-3">
                      <div style={{ padding: "10px 12px", background: "var(--bg-input)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-card)" }}>
                        <div className="text-xs mb-1">Patient</div>
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-sm">{patient?.avatar}</div>
                          <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{patient?.name}</span>
                        </div>
                        <div className="text-xs mt-1">{patient?.id} · {patient?.mobile}</div>
                      </div>
                      <div style={{ padding: "10px 12px", background: "var(--bg-input)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-card)" }}>
                        <div className="text-xs mb-1">Delivery Address</div>
                        <div className="flex items-center gap-1">
                          <MapPin size={11} color="var(--teal-400)" />
                          <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{order.address || "Not provided"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Medicines */}
                    {rx && (
                      <div style={{ marginBottom: 14 }}>
                        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                          Items ({rx.medicines.length})
                          {rx.singleUse && (
                            <span style={{ marginLeft: 8, color: "var(--amber-400)", textTransform: "none", fontWeight: 600, letterSpacing: 0 }}>
                              🔒 Single-use Prescription
                            </span>
                          )}
                        </div>
                        {rx.medicines.map((m, i) => (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", background: "var(--bg-input)", borderRadius: 6, marginBottom: 4, border: "1px solid var(--border-card)" }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--teal-500)", flexShrink: 0 }} />
                            <span style={{ flex: 1, fontSize: "0.82rem", fontWeight: 600 }}>{m.name}</span>
                            <span className="text-xs">{m.duration}</span>
                            <span className="text-xs" style={{ color: "var(--teal-400)", fontWeight: 600 }}>×{m.qty || "—"}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Button */}
                    {transition && transition.next && (
                      <button
                        id={`advance-order-${order.id}`}
                        className="btn btn-primary w-full"
                        onClick={() => advanceStatus(order)}
                      >
                        <transition.icon size={16} />
                        {transition.label}
                        <ArrowRight size={15} style={{ marginLeft: 4 }} />
                      </button>
                    )}
                    {order.status === "delivered" && (
                      <div className="flex items-center justify-center gap-2" style={{
                        padding: "10px",
                        background: "rgba(16,185,129,0.08)",
                        borderRadius: "var(--radius-md)",
                        border: "1px solid rgba(16,185,129,0.2)",
                        color: "var(--emerald-500)",
                        fontSize: "0.875rem",
                        fontWeight: 700,
                      }}>
                        <CheckCircle size={16} /> Order Fulfilled Successfully
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
