// MediLink - Patient Prescriptions & 1-Click Order
import { useState } from "react";
import { FileText, ShoppingCart, Lock, AlertCircle, ChevronDown, ChevronUp, Check, Download, Printer } from "lucide-react";
import { useApp } from "../../context/AppContext";

function RxPrintView({ rx, patient, doctor, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2 className="modal-title">Digital Prescription — {rx.id}</h2>
          <div className="flex gap-2">
            <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Print
            </button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>✕</button>
          </div>
        </div>
        <div className="modal-body">
          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, rgba(13,148,136,0.1), rgba(99,102,241,0.1))",
            border: "1px solid rgba(13,148,136,0.2)",
            borderRadius: "var(--radius-lg)",
            padding: "16px 20px",
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: "var(--teal-400)" }}>
                🏥 MediLink
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", marginTop: 4 }}>{doctor?.name}</div>
              <div className="text-xs">{doctor?.specialization} · {doctor?.hospital}</div>
              <div className="text-xs">Reg No: {doctor?.regNo}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 700, color: "var(--text-accent)" }}>{rx.id}</div>
              <div className="text-xs">{new Date(rx.date).toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })}</div>
              {rx.isEmergency && <span className="pill pill-emergency mt-1">Emergency</span>}
              {rx.singleUse && <div className="text-xs" style={{ color: "var(--amber-400)", marginTop: 4 }}>🔒 Single-Use Only</div>}
            </div>
          </div>

          {/* Patient */}
          <div style={{ marginBottom: 16, padding: "12px 16px", background: "var(--bg-input)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-card)" }}>
            <div style={{ fontWeight: 700 }}>{patient?.name}</div>
            <div className="text-xs">{patient?.id} · DOB: {patient?.dob} · Blood: {patient?.bloodGroup}</div>
            <div className="text-xs">{patient?.address}</div>
          </div>

          {/* Diagnosis */}
          <div style={{ marginBottom: 14 }}>
            <div className="form-label">Diagnosis</div>
            <div style={{ fontWeight: 600 }}>{rx.diagnosis}</div>
          </div>

          {/* Medicines Table */}
          <div className="form-label">Medications</div>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 16 }}>
            <thead>
              <tr style={{ background: "var(--bg-input)" }}>
                {["Medicine", "M", "A", "E", "N", "Food", "Duration"].map((h) => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid var(--border)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rx.medicines.map((m, i) => (
                <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding: "8px 12px", fontSize: "0.85rem", fontWeight: 600 }}>{m.name}</td>
                  {["morning","afternoon","evening","night"].map((t) => (
                    <td key={t} style={{ padding: "8px 12px", textAlign: "center" }}>
                      {m[t] ? <Check size={13} color="var(--teal-400)" /> : <span style={{ color: "var(--border)", fontSize: "0.75rem" }}>—</span>}
                    </td>
                  ))}
                  <td style={{ padding: "8px 12px", fontSize: "0.8rem", color: "var(--text-secondary)" }}>{m.beforeFood ? "Before" : "After"}</td>
                  <td style={{ padding: "8px 12px", fontSize: "0.8rem", color: "var(--text-secondary)" }}>{m.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {rx.notes && (
            <div style={{ padding: "12px 16px", background: "rgba(13,148,136,0.06)", borderRadius: "var(--radius-md)", border: "1px solid rgba(13,148,136,0.15)", fontSize: "0.85rem", color: "var(--text-secondary)", fontStyle: "italic", marginBottom: 14 }}>
              📋 {rx.notes}
            </div>
          )}

          {rx.followUpDate && (
            <div style={{ color: "var(--teal-400)", fontSize: "0.875rem", fontWeight: 600 }}>
              📅 Follow-up: {new Date(rx.followUpDate).toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PatientPrescriptions({ setTab }) {
  const { state, dispatch, notify } = useApp();
  const p = state.currentPatient;
  const [expandedRx, setExpandedRx] = useState(null);
  const [printRx, setPrintRx] = useState(null);
  const [ordering, setOrdering] = useState(null);

  const myRx = state.prescriptions
    .filter((rx) => rx.patientId === p.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  function handleOrder(rx) {
    if (ordering) return;
    const activeOrder = state.orders.find(
      (order) =>
        order.prescriptionId === rx.id &&
        !["delivered", "completed", "cancelled"].includes(order.status)
    );
    if (activeOrder) return notify("This prescription already has an order in progress", "error");
    if (rx.singleUse && rx.status !== "active") return notify("This single-use prescription has already been used", "error");
    if (rx.singleUse && rx.orderId) return notify("This single-use prescription has already been ordered", "error");
    if (!p.address?.trim()) return notify("Add a delivery address before ordering medicines", "error");

    setOrdering(rx.id);
    setTimeout(() => {
      const orderId = "ORD" + String(state.orders.length + 1).padStart(3, "0");
      const order = {
        id: orderId,
        prescriptionId: rx.id,
        patientId: p.id,
        patientName: p.name,
        pharmacyId: "PH001",
        status: "ordered",
        isEmergency: rx.isEmergency,
        orderedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        address: p.address,
        totalItems: rx.medicines.length,
        timeline: [
          { status: "ordered", label: "Order Placed", time: new Date().toLocaleString("en-IN", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" }) },
        ],
      };
      dispatch({ type: "ADD_ORDER", payload: order });
      notify(`🛒 Order ${orderId} placed successfully! Track in My Orders`, "success");
      setOrdering(null);
      setTab("orders");
    }, 1200);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Prescriptions</h1>
        <p className="page-subtitle">Digital Medical Wallet — all your prescriptions in one place</p>
      </div>

      {myRx.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FileText size={24} /></div>
          <p style={{ fontWeight: 600 }}>No prescriptions yet</p>
          <p className="text-xs">Your doctor's prescriptions will appear here</p>
        </div>
      ) : (
        myRx.map((rx) => {
          const doc = state.doctors.find((d) => d.id === rx.doctorId);
          const isExpanded = expandedRx === rx.id;
          const activeOrder = state.orders.find(
            (order) =>
              order.prescriptionId === rx.id &&
              !["delivered", "completed", "cancelled"].includes(order.status)
          );
          const canOrder = rx.singleUse
            ? !rx.orderId && rx.status === "active"
            : !activeOrder;

          return (
            <div key={rx.id} className="rx-card mb-3">
              <div className="rx-card-header">
                <div className="flex items-center gap-3">
                  <div style={{
                    width: 42, height: 42, borderRadius: "var(--radius-md)",
                    background: rx.isEmergency ? "rgba(244,63,94,0.12)" : "rgba(13,148,136,0.12)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {rx.isEmergency
                      ? <AlertCircle size={20} color="var(--rose-500)" />
                      : <FileText size={20} color="var(--teal-400)" />
                    }
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{rx.diagnosis}</div>
                    <div className="text-xs">
                      {doc?.name} · {new Date(rx.date).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {rx.singleUse && <Lock size={13} color="var(--amber-400)" title="Single-use prescription" />}
                  {rx.isEmergency && <span className="pill pill-emergency">Emergency</span>}
                  <span className={`pill pill-${rx.status === "ordered" ? "ordered" : rx.status === "delivered" ? "delivered" : rx.status === "completed" ? "completed" : "active"}`}>
                    {rx.status}
                  </span>
                  <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => setExpandedRx(isExpanded ? null : rx.id)}
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? "Collapse" : "Expand"}
                  >
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="rx-card-body">
                  {/* Medicine List */}
                  <div className="section-title mb-2" style={{ fontSize: "0.82rem" }}>
                    Medications ({rx.medicines.length})
                  </div>
                  {rx.medicines.map((m, i) => (
                    <div key={i} className="medicine-row">
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{m.name}</div>
                        <div className="text-xs">{m.beforeFood ? "Before Food" : "After Food"} · {m.duration}</div>
                      </div>
                      <div className="flex gap-2 items-center">
                        {["morning","afternoon","evening","night"].map((t) => (
                          <div key={t} style={{ textAlign:"center" }}>
                            <div className={`medicine-dot ${m[t] ? "active" : ""}`} title={t} />
                            <div style={{ fontSize:"0.6rem", color:"var(--text-muted)", marginTop:2 }}>{t[0].toUpperCase()}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {rx.notes && (
                    <div style={{ marginTop: 12, padding: "10px 12px", background: "rgba(13,148,136,0.06)", borderRadius: "var(--radius-sm)", fontSize: "0.82rem", color: "var(--text-secondary)", fontStyle: "italic" }}>
                      📋 {rx.notes}
                    </div>
                  )}

                  {rx.followUpDate && (
                    <div className="flex items-center gap-2 mt-3" style={{ fontSize: "0.82rem", color: "var(--teal-400)" }}>
                      📅 Follow-up: {new Date(rx.followUpDate).toLocaleDateString("en-IN", { weekday:"short", day:"numeric", month:"long" })}
                    </div>
                  )}

                  <hr className="divider" />
                  <div className="flex gap-2">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPrintRx(rx)}
                    >
                      <Download size={14} /> View / Print
                    </button>
                    {canOrder ? (
                      <button
                        id={`order-rx-${rx.id}`}
                        className="btn btn-primary btn-sm"
                        onClick={() => handleOrder(rx)}
                        disabled={ordering === rx.id}
                      >
                        {ordering === rx.id
                          ? "Placing Order..."
                          : <><ShoppingCart size={14} /> Order Medicines</>
                        }
                      </button>
                    ) : (
                      (rx.orderId || activeOrder) && (
                        <span className="pill pill-ordered" style={{ alignSelf: "center" }}>
                          Ordered — {rx.orderId}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}

      {printRx && (
        <RxPrintView
          rx={printRx}
          patient={p}
          doctor={state.doctors.find((d) => d.id === printRx.doctorId)}
          onClose={() => setPrintRx(null)}
        />
      )}
    </div>
  );
}
