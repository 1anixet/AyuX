// MediLink - Patient Detail Modal / Drawer — shown when clicking a patient in Doctor portal
import { useState } from "react";
import {
  X, Phone, Droplets, MapPin, AlertCircle, FileText,
  Microscope, Calendar, ShoppingBag, FilePlus, Clock
} from "lucide-react";
import { useApp } from "../../context/AppContext";

export default function PatientDetailDrawer({ patient, onClose, onNewRx, onTimeline }) {
  const { state } = useApp();
  const [tab, setTab] = useState("summary");

  if (!patient) return null;

  const rxList = state.prescriptions
    .filter((rx) => rx.patientId === patient.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const reports = state.labReports.filter((r) => r.patientId === patient.id);
  const orders  = state.orders.filter((o) => o.patientId === patient.id);

  const age = patient.dob
    ? Math.floor((new Date() - new Date(patient.dob)) / (365.25 * 24 * 60 * 60 * 1000))
    : "—";

  return (
    <>
      {/* Overlay */}
      <div
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(4px)", zIndex: 900,
        }}
        onClick={onClose}
      />

      {/* Drawer */}
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0,
        width: 480, maxWidth: "100vw",
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border)",
        zIndex: 901,
        display: "flex", flexDirection: "column",
        boxShadow: "-8px 0 40px rgba(0,0,0,0.5)",
        animation: "slideInRight 0.25s cubic-bezier(0.4,0,0.2,1)",
      }}>
        {/* Header */}
        <div style={{
          padding: "20px 24px",
          borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <div className="avatar avatar-lg">{patient.avatar}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem" }}>
              {patient.name}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs">{patient.id}</span>
              <span className="text-xs" style={{ display:"flex", alignItems:"center", gap:3 }}>
                <Droplets size={10} color="var(--rose-500)" />
                {patient.bloodGroup}
              </span>
              <span className="text-xs">{age} yrs</span>
            </div>
            <div className="flex gap-1 mt-1" style={{ flexWrap:"wrap" }}>
              {patient.conditions.map((c) => (
                <span key={c} className="condition-tag" style={{ fontSize:"0.65rem" }}>{c}</span>
              ))}
            </div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        {/* Quick Info */}
        <div style={{ padding: "12px 24px", borderBottom: "1px solid var(--border)", display:"flex", flexDirection:"column", gap:6 }}>
          <div className="flex items-center gap-2 text-xs">
            <Phone size={12} color="var(--teal-400)" />
            <span>{patient.mobile}</span>
          </div>
          {patient.address && (
            <div className="flex items-center gap-2 text-xs">
              <MapPin size={12} color="var(--indigo-400)" />
              <span style={{ color:"var(--text-secondary)" }}>{patient.address}</span>
            </div>
          )}
          {patient.emergencyContact && (
            <div className="flex items-center gap-2 text-xs">
              <AlertCircle size={12} color="var(--amber-400)" />
              <span style={{ color:"var(--text-secondary)" }}>Emergency: {patient.emergencyContact}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ padding: "12px 24px", borderBottom: "1px solid var(--border)", display:"flex", gap:8 }}>
          <button
            id={`drawer-new-rx-${patient.id}`}
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={() => { onNewRx && onNewRx(patient); onClose(); }}
          >
            <FilePlus size={14} /> New Prescription
          </button>
          <button
            id={`drawer-timeline-${patient.id}`}
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={() => { onTimeline && onTimeline(patient); onClose(); }}
          >
            <Calendar size={14} /> Timeline
          </button>
        </div>

        {/* Tab Bar */}
        <div style={{ display:"flex", padding:"12px 24px 0", gap:4, borderBottom:"1px solid var(--border)" }}>
          {[
            { id:"summary",  label:"Summary",      count: null },
            { id:"rx",       label:"Prescriptions", count: rxList.length },
            { id:"reports",  label:"Reports",       count: reports.length },
            { id:"orders",   label:"Orders",        count: orders.length },
          ].map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${tab === t.id ? "active" : ""}`}
              style={{ flex:1, padding:"7px 4px", fontSize:"0.75rem", borderRadius:"8px 8px 0 0" }}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.count !== null && (
                <span style={{
                  marginLeft:4, background: tab===t.id ? "rgba(255,255,255,0.2)" : "var(--bg-card)",
                  padding:"1px 6px", borderRadius:99, fontSize:"0.68rem", fontWeight:700,
                }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ flex:1, overflowY:"auto", padding:"16px 24px" }}>
          {tab === "summary" && (
            <div>
              <div className="grid-2" style={{ gap:10, marginBottom:14 }}>
                {[
                  { label:"Total Rx",    value: rxList.length,       icon: FileText,  color:"var(--teal-400)" },
                  { label:"Lab Reports", value: reports.length,      icon: Microscope,color:"var(--emerald-400)" },
                  { label:"Orders",      value: orders.length,       icon: ShoppingBag,color:"var(--indigo-400)" },
                  { label:"Follow-ups",  value: rxList.filter(r=>r.followUpDate).length, icon: Calendar, color:"var(--amber-400)" },
                ].map((s) => (
                  <div key={s.label} style={{
                    padding:"12px", background:"var(--bg-card)",
                    borderRadius:"var(--radius-md)", border:"1px solid var(--border-card)",
                    display:"flex", alignItems:"center", gap:10,
                  }}>
                    <s.icon size={18} color={s.color} />
                    <div>
                      <div style={{ fontWeight:800, fontSize:"1.1rem", lineHeight:1 }}>{s.value}</div>
                      <div className="text-xs">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Latest Rx */}
              {rxList[0] && (
                <div style={{ padding:"12px 14px", background:"var(--bg-card)", borderRadius:"var(--radius-md)", border:"1px solid var(--border-card)" }}>
                  <div style={{ fontSize:"0.72rem", fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:6 }}>
                    Latest Prescription
                  </div>
                  <div style={{ fontWeight:700, fontSize:"0.9rem" }}>{rxList[0].diagnosis}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock size={11} color="var(--text-muted)" />
                    <span className="text-xs">{new Date(rxList[0].date).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</span>
                    <span className={`pill pill-${rxList[0].status === "active" ? "active" : rxList[0].status === "ordered" ? "ordered" : "completed"}`} style={{ fontSize:"0.65rem", padding:"2px 7px" }}>
                      {rxList[0].status}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "rx" && (
            <div>
              {rxList.length === 0 ? (
                <div className="empty-state"><p>No prescriptions yet</p></div>
              ) : (
                rxList.map((rx) => (
                  <div key={rx.id} style={{
                    padding:"12px 14px", background:"var(--bg-card)",
                    borderRadius:"var(--radius-md)", border:"1px solid var(--border-card)",
                    marginBottom:8,
                  }}>
                    <div className="flex justify-between items-center">
                      <div style={{ fontWeight:700, fontSize:"0.875rem" }}>{rx.diagnosis}</div>
                      <span className={`pill pill-${rx.status === "active" ? "active" : rx.status === "ordered" ? "ordered" : "completed"}`} style={{ fontSize:"0.65rem" }}>{rx.status}</span>
                    </div>
                    <div className="text-xs mt-1">
                      {new Date(rx.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                      {" · "}{rx.medicines.length} medicine{rx.medicines.length > 1 ? "s" : ""}
                    </div>
                    {rx.medicines.slice(0,2).map((m,i) => (
                      <div key={i} className="text-xs mt-1" style={{ color:"var(--text-secondary)" }}>
                        • {m.name} ({m.duration})
                      </div>
                    ))}
                    {rx.medicines.length > 2 && (
                      <div className="text-xs" style={{ color:"var(--text-muted)" }}>+{rx.medicines.length-2} more…</div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "reports" && (
            <div>
              {reports.length === 0 ? (
                <div className="empty-state"><p>No lab reports yet</p></div>
              ) : (
                reports.map((r) => (
                  <div key={r.id} style={{
                    padding:"12px 14px", background:"var(--bg-card)",
                    borderRadius:"var(--radius-md)", border:"1px solid var(--border-card)", marginBottom:8,
                  }}>
                    <div style={{ fontWeight:700, fontSize:"0.875rem" }}>{r.name}</div>
                    <div className="text-xs">{r.type} · {r.lab} · {new Date(r.date).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>
                    {r.summary && <div className="text-xs mt-1" style={{ color:"var(--text-secondary)", fontStyle:"italic" }}>{r.summary}</div>}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "orders" && (
            <div>
              {orders.length === 0 ? (
                <div className="empty-state"><p>No orders yet</p></div>
              ) : (
                orders.map((o) => (
                  <div key={o.id} style={{
                    padding:"12px 14px", background:"var(--bg-card)",
                    borderRadius:"var(--radius-md)", border:"1px solid var(--border-card)", marginBottom:8,
                  }}>
                    <div className="flex justify-between items-center">
                      <div style={{ fontWeight:700, fontSize:"0.875rem" }}>{o.id}</div>
                      <span className={`pill pill-${o.status === "processing" ? "processing" : o.status === "delivered" ? "delivered" : "ordered"}`} style={{ fontSize:"0.65rem" }}>{o.status}</span>
                    </div>
                    <div className="text-xs mt-1">
                      {o.totalItems} item{o.totalItems > 1 ? "s" : ""} · {new Date(o.orderedAt).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </>
  );
}
