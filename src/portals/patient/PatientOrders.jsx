// MediLink - Patient Orders & Live Delivery Tracker
import { ShoppingBag, Truck, CheckCircle, Package, Clock, MapPin } from "lucide-react";
import { useApp } from "../../context/AppContext";

const STEPS = [
  { key: "ordered",    label: "Order Placed",   icon: ShoppingBag },
  { key: "processing", label: "Processing",     icon: Package },
  { key: "dispatched", label: "Out for Delivery", icon: Truck },
  { key: "delivered",  label: "Delivered",      icon: CheckCircle },
];

const STEP_INDEX = { ordered: 0, processing: 1, dispatched: 2, delivered: 3, completed: 3 };

export default function PatientOrders() {
  const { state } = useApp();
  const p = state.currentPatient;
  const myOrders = state.orders
    .filter((o) => o.patientId === p.id)
    .sort((a, b) => new Date(b.orderedAt) - new Date(a.orderedAt));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">Track your medicine orders in real-time</p>
      </div>

      {myOrders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ShoppingBag size={24} /></div>
          <p style={{ fontWeight: 600 }}>No orders yet</p>
          <p className="text-xs">Order medicines from your active prescriptions</p>
        </div>
      ) : (
        myOrders.map((order) => {
          const rx = state.prescriptions.find((r) => r.id === order.prescriptionId);
          const currentStep = STEP_INDEX[order.status] ?? 0;

          return (
            <div key={order.id} className="card mb-4">
              {/* Order Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div style={{
                    width: 44, height: 44, borderRadius: "var(--radius-md)",
                    background: order.isEmergency ? "rgba(244,63,94,0.12)" : "rgba(99,102,241,0.12)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Truck size={20} color={order.isEmergency ? "var(--rose-500)" : "var(--indigo-400)"} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.95rem" }}>{order.id}</div>
                    <div className="text-xs">
                      {order.totalItems} medicine{order.totalItems > 1 ? "s" : ""} ·{" "}
                      {new Date(order.orderedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })}
                    </div>
                  </div>
                </div>
                <span className={`pill pill-${order.status === "processing" ? "processing" : order.status === "dispatched" ? "ordered" : order.status === "delivered" ? "delivered" : "active"}`}>
                  {order.status}
                </span>
              </div>

              {/* Delivery Progress Bar */}
              <div className="delivery-steps">
                {/* Track line */}
                <div style={{
                  position: "absolute",
                  top: 17, left: "12%", right: "12%",
                  height: 3,
                  background: `linear-gradient(to right, var(--teal-500) ${(currentStep / 3) * 100}%, var(--bg-input) ${(currentStep / 3) * 100}%)`,
                  borderRadius: 2,
                  transition: "all 0.8s ease",
                }} />
                {STEPS.map((step, idx) => {
                  const done = idx < currentStep;
                  const active = idx === currentStep;
                  return (
                    <div key={step.key} className="delivery-step">
                      <div className={`delivery-step-dot ${done ? "done" : active ? "active" : ""}`}>
                        <step.icon size={16} color={done || active ? "white" : "var(--text-muted)"} />
                      </div>
                      <div className={`delivery-step-label ${done ? "done" : active ? "active" : ""}`}>
                        {step.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Address */}
              {order.address && (
                <div className="flex items-center gap-2 mt-3" style={{
                  padding: "8px 12px",
                  background: "var(--bg-input)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.8rem",
                  color: "var(--text-secondary)",
                }}>
                  <MapPin size={13} color="var(--teal-400)" />
                  {order.address}
                </div>
              )}

              {/* Timeline */}
              {order.timeline && order.timeline.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
                    Order Timeline
                  </div>
                  <div className="timeline">
                    {order.timeline.map((event, i) => (
                      <div key={i} className="timeline-item">
                        {i < order.timeline.length - 1 && <div className="timeline-line" />}
                        <div className="timeline-dot" />
                        <div className="timeline-content">
                          <div className="timeline-label">{event.label}</div>
                          <div className="timeline-time">
                            <Clock size={10} style={{ display: "inline", marginRight: 3, verticalAlign: "middle" }} />
                            {event.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {rx && (
                <div className="text-xs mt-3" style={{ color: "var(--text-muted)" }}>
                  Prescription: {rx.id} · {rx.diagnosis}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
