// MediLink - Patient Dashboard
import { FileText, ShoppingBag, Microscope, Calendar, Truck, Bell } from "lucide-react";
import { useApp } from "../../context/AppContext";

export default function PatientDashboard({ setTab }) {
  const { state } = useApp();
  const p = state.currentPatient;

  const myRx = state.prescriptions.filter((rx) => rx.patientId === p.id);
  const activeRx = myRx.filter((rx) => rx.status === "active");
  const myOrders = state.orders.filter((o) => o.patientId === p.id);
  const activeOrders = myOrders.filter((o) => o.status !== "delivered" && o.status !== "completed");
  const myReports = state.labReports.filter((r) => r.patientId === p.id);

  const latestRx = myRx[myRx.length - 1];
  const latestRxDoctor = latestRx ? state.doctors.find((d) => d.id === latestRx.doctorId) : null;

  const nextFollowUp = myRx
    .filter((rx) => rx.followUpDate)
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .find((rx) => new Date(rx.followUpDate) >= new Date());

  const stats = [
    { label: "Active Prescriptions",  value: activeRx.length,    icon: FileText,   color: "#0d9488", bg: "rgba(13,148,136,0.12)" },
    { label: "Orders In Progress",    value: activeOrders.length, icon: ShoppingBag, color: "#6366f1", bg: "rgba(99,102,241,0.12)" },
    { label: "Lab Reports",           value: myReports.length,   icon: Microscope,  color: "#10b981", bg: "rgba(16,185,129,0.12)" },
    { label: "Total Prescriptions",   value: myRx.length,        icon: Calendar,    color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <div className="avatar avatar-lg">{p.avatar}</div>
          <div>
            <h1 className="page-title" style={{ marginBottom: 2 }}>Hello, {p.name.split(" ")[0]}! 👋</h1>
            <div className="flex gap-2 items-center">
              <p className="page-subtitle" style={{ marginBottom: 0 }}>{p.id} · {p.bloodGroup}</p>
              {p.conditions.map((c) => <span key={c} className="condition-tag">{c}</span>)}
            </div>
          </div>
        </div>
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

      <div className="grid-2">
        {/* Active Prescriptions Preview */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">
              <FileText size={17} color="var(--teal-400)" />
              Active Prescriptions
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setTab("prescriptions")}>View All</button>
          </div>

          {activeRx.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <p>No active prescriptions</p>
            </div>
          ) : (
            activeRx.slice(0, 3).map((rx) => {
              const doc = state.doctors.find((d) => d.id === rx.doctorId);
              return (
                <div key={rx.id} style={{
                  padding: "12px",
                  background: "var(--bg-input)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-card)",
                  marginBottom: 8,
                }}>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{rx.diagnosis}</div>
                  <div className="text-xs mt-1">Dr. {doc?.name} · {new Date(rx.date).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="pill pill-active">Active</span>
                    {rx.singleUse && <span style={{ fontSize: "0.7rem", color: "var(--amber-400)" }}>🔒 Single-use</span>}
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ marginLeft: "auto", fontSize: "0.75rem" }}
                      onClick={() => setTab("prescriptions")}
                    >
                      Order Medicines
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Order Status + Follow-up */}
        <div className="flex-col gap-4">
          {/* Live Order Tracking */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">
                <Truck size={17} color="var(--indigo-400)" />
                Live Order Status
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setTab("tracking")}>Track</button>
            </div>

            {activeOrders.length === 0 ? (
              <div className="text-xs" style={{ color: "var(--text-muted)", textAlign: "center", padding: 16 }}>
                No active deliveries
              </div>
            ) : (
              activeOrders.slice(0, 2).map((order) => {
                const stepMap = { ordered: 0, processing: 1, dispatched: 2, delivered: 3 };
                const step = stepMap[order.status] ?? 0;
                const labels = ["Ordered", "Processing", "Dispatched", "Delivered"];
                return (
                  <div key={order.id} style={{ marginBottom: 8 }}>
                    <div className="flex justify-between text-xs mb-2">
                      <span>{order.id}</span>
                      <span className={`pill pill-${order.status === "processing" ? "processing" : "ordered"}`}>{order.status}</span>
                    </div>
                    <div style={{ display: "flex", gap: 2 }}>
                      {labels.map((l, i) => (
                        <div key={l} style={{
                          flex: 1, height: 4, borderRadius: 2,
                          background: i <= step ? "var(--teal-500)" : "var(--bg-input)",
                          transition: "background 0.5s ease",
                        }} />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs mt-1">
                      {labels.map((l, i) => (
                        <span key={l} style={{ color: i <= step ? "var(--teal-400)" : "var(--text-muted)" }}>{l}</span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Next Follow-up */}
          <div className="card">
            <div className="section-title mb-3">
              <Bell size={17} color="var(--emerald-500)" />
              Next Follow-up
            </div>
            {nextFollowUp ? (
              <div>
                <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--teal-400)" }}>
                  {new Date(nextFollowUp.followUpDate).toLocaleDateString("en-IN", { weekday:"short", day:"numeric", month:"long" })}
                </div>
                <div className="text-xs mt-1">{nextFollowUp.diagnosis}</div>
                <div className="text-xs">
                  {Math.ceil((new Date(nextFollowUp.followUpDate) - new Date()) / 86400000)} days from today
                </div>
              </div>
            ) : (
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>No upcoming follow-ups</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
