// MediLink - Treatment Timeline with Calendar (Doctor View)
import { useState } from "react";
import { FileText, Microscope, Calendar as CalendarIcon, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Download, Image as ImageIcon } from "lucide-react";
import { useApp } from "../../context/AppContext";

function PrescriptionDetail({ rx, patient, doctor }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rx-card mb-3" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-card)", overflow: "hidden" }}>
      <div className="rx-card-header" style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: open ? "1px solid var(--border-card)" : "none" }}>
        <div className="flex items-center gap-3">
          <div style={{
            width: 40, height: 40, borderRadius: "var(--radius-md)",
            background: "rgba(13,148,136,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <FileText size={18} color="var(--teal-400)" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{rx.diagnosis}</div>
            <div className="text-xs">
              {new Date(rx.date).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}
              {rx.singleUse && <span style={{ color: "var(--amber-400)", marginLeft: 8 }}>· Single-Use</span>}
              {rx.isEmergency && <span style={{ color: "var(--rose-500)", marginLeft: 8 }}>· Emergency</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`pill pill-${rx.status === "ordered" ? "ordered" : rx.status === "completed" ? "completed" : rx.status === "delivered" ? "delivered" : "active"}`}>
            {rx.status}
          </span>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setOpen(!open)}>
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="rx-card-body" style={{ padding: "16px" }}>
          {/* Medicines */}
          <div className="section-title mb-2" style={{ fontSize: "0.82rem" }}>
            <FileText size={14} color="var(--teal-400)" />
            Medications ({rx.medicines?.length || 0})
          </div>
          {rx.medicines?.map((m, i) => (
            <div className="medicine-row flex justify-between items-center py-2 border-b border-gray-100" key={i} style={{ borderBottom: "1px solid var(--border-card)" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{m.name}</div>
                <div className="text-xs">{m.beforeFood ? "Before Food" : "After Food"} · {m.duration}</div>
              </div>
              <div className="medicine-dot-row flex gap-1">
                {["morning","afternoon","evening","night"].map((t) => (
                  <div
                    key={t}
                    className={`medicine-dot ${m[t] ? "active" : ""}`}
                    title={t}
                    style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: m[t] ? "var(--teal-500)" : "var(--border-card)"
                    }}
                  />
                ))}
              </div>
            </div>
          ))}

          {rx.notes && (
            <div className="text-xs mt-3" style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>
              📋 {rx.notes}
            </div>
          )}

          {rx.followUpDate && (
            <div className="flex items-center gap-2 mt-3" style={{ fontSize: "0.8rem", color: "var(--teal-400)" }}>
              <CalendarIcon size={13} />
              Follow-up: {new Date(rx.followUpDate).toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TreatmentTimeline() {
  const { state } = useApp();
  const [selectedPatientId, setSelectedPatientId] = useState(state.selectedPatientId || "");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // Format YYYY-MM-DD in local time to avoid timezone shifts
  const getLocalDateString = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedDateStr, setSelectedDateStr] = useState(getLocalDateString(new Date()));

  const patient = state.patients.find((p) => p.id === selectedPatientId);
  const patientRx = state.prescriptions.filter((rx) => rx.patientId === selectedPatientId);
  const patientReports = state.labReports.filter((r) => r.patientId === selectedPatientId);
  const patientOrders = state.orders.filter((o) => o.patientId === selectedPatientId);

  // Helper to extract date string from various formats
  const getDateStr = (dateVal) => {
    if (!dateVal) return "";
    if (typeof dateVal === 'string') return dateVal.split('T')[0];
    return getLocalDateString(new Date(dateVal));
  };

  // Find items for selected date
  const selectedRx = patientRx.filter(rx => getDateStr(rx.date) === selectedDateStr);
  const selectedReports = patientReports.filter(r => getDateStr(r.date) === selectedDateStr);
  const selectedOrders = patientOrders.filter(o => getDateStr(o.orderedAt) === selectedDateStr);

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Empty slots before first day
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Actual days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateObj = new Date(year, month, i);
      const dateStr = getLocalDateString(dateObj);
      const isSelected = selectedDateStr === dateStr;
      
      const hasRx = patientRx.some(rx => getDateStr(rx.date) === dateStr);
      const hasReport = patientReports.some(r => getDateStr(r.date) === dateStr);
      const hasOrder = patientOrders.some(o => getDateStr(o.orderedAt) === dateStr);

      days.push(
        <div 
          key={i} 
          className={`calendar-day ${isSelected ? 'selected' : ''}`}
          onClick={() => setSelectedDateStr(dateStr)}
          style={{
            padding: "8px",
            minHeight: "60px",
            border: "1px solid var(--border-card)",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: isSelected ? "var(--teal-500)" : "var(--bg-card)",
            color: isSelected ? "white" : "inherit",
            transition: "all 0.2s ease"
          }}
        >
          <span style={{ fontWeight: isSelected ? 700 : 500, marginBottom: "4px" }}>{i}</span>
          <div className="flex gap-1">
            {hasRx && <div style={{ width: 6, height: 6, borderRadius: "50%", background: isSelected ? "white" : "var(--teal-400)" }} title="Prescription" />}
            {hasReport && <div style={{ width: 6, height: 6, borderRadius: "50%", background: isSelected ? "white" : "var(--emerald-400)" }} title="Lab Report" />}
            {hasOrder && <div style={{ width: 6, height: 6, borderRadius: "50%", background: isSelected ? "white" : "var(--indigo-400)" }} title="Order" />}
          </div>
        </div>
      );
    }

    return (
      <div className="calendar-container">
        <div className="flex justify-between items-center mb-4">
          <div style={{ fontWeight: 800, fontSize: "1.1rem" }}>
            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </div>
          <div className="flex gap-2">
            <button className="btn btn-ghost btn-icon btn-sm" onClick={prevMonth}><ChevronLeft size={18} /></button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={nextMonth}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "8px", marginBottom: "8px", textAlign: "center", fontWeight: 600, fontSize: "0.8rem", color: "var(--text-muted)" }}>
          {weekDays.map(d => <div key={d}>{d}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "8px" }}>
          {days}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Treatment Timeline</h1>
        <p className="page-subtitle">Interactive calendar view of prescriptions, tests, and consultations</p>
      </div>

      <div className="form-group mb-4">
        <label className="form-label" htmlFor="timeline-patient">Select Patient</label>
        <select
          id="timeline-patient"
          className="form-select"
          style={{ maxWidth: 400 }}
          value={selectedPatientId}
          onChange={(e) => setSelectedPatientId(e.target.value)}
        >
          <option value="">— Select a patient —</option>
          {state.patients.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
          ))}
        </select>
      </div>

      {!selectedPatientId ? (
        <div className="empty-state">
          <div className="empty-state-icon"><CalendarIcon size={24} /></div>
          <p style={{ fontWeight: 600 }}>Select a patient to view their timeline</p>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems: "start", gap: "24px" }}>
          
          {/* Left Column: Calendar */}
          <div className="card" style={{ padding: "20px" }}>
            {renderCalendar()}
            <div className="flex gap-4 mt-6 text-xs justify-center" style={{ color: "var(--text-secondary)" }}>
              <div className="flex items-center gap-1"><div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--teal-400)" }}/> Prescription</div>
              <div className="flex items-center gap-1"><div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--emerald-400)" }}/> Lab Report</div>
              <div className="flex items-center gap-1"><div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--indigo-400)" }}/> Order</div>
            </div>
          </div>

          {/* Right Column: Daily Summary */}
          <div>
            <div className="section-title mb-4" style={{ fontSize: "1.1rem", borderBottom: "1px solid var(--border)", paddingBottom: "12px" }}>
              <CalendarIcon size={18} color="var(--indigo-400)" />
              Summary for {new Date(selectedDateStr).toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })}
            </div>
            
            {selectedRx.length === 0 && selectedReports.length === 0 && selectedOrders.length === 0 ? (
              <div className="empty-state" style={{ padding: "40px 20px" }}>
                <p>No records for this date</p>
              </div>
            ) : (
              <div className="flex-col gap-4">
                
                {/* Prescriptions on this date */}
                {selectedRx.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px", color: "var(--teal-500)" }}>Prescriptions</h3>
                    {selectedRx.map((rx) => (
                      <PrescriptionDetail
                        key={rx.id}
                        rx={rx}
                        patient={patient}
                        doctor={state.doctors.find((d) => d.id === rx.doctorId)}
                      />
                    ))}
                  </div>
                )}

                {/* Lab Reports on this date */}
                {selectedReports.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px", color: "var(--emerald-500)" }}>Lab Reports</h3>
                    {selectedReports.map((r) => (
                      <div key={r.id} style={{
                        padding: "16px", background: "var(--bg-card)",
                        borderRadius: "var(--radius-md)", border: "1px solid var(--border)", marginBottom: 8,
                      }}>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{r.name}</div>
                            <div className="text-xs" style={{ color: "var(--text-secondary)" }}>{r.lab} · {r.type}</div>
                          </div>
                          <div className="flex gap-2">
                            <button className="btn btn-ghost btn-icon btn-sm" title="View PDF">
                              <FileText size={16} />
                            </button>
                            <button className="btn btn-ghost btn-icon btn-sm" title="View Image/Scan">
                              <ImageIcon size={16} />
                            </button>
                          </div>
                        </div>
                        {r.summary && (
                          <div className="text-sm mt-2 p-3" style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-sm)", fontStyle: "italic", borderLeft: "3px solid var(--emerald-400)" }}>
                            {r.summary}
                          </div>
                        )}
                        <div className="mt-3 flex gap-2">
                          <button className="btn btn-secondary btn-sm" style={{ fontSize: "0.75rem", padding: "4px 8px" }}>
                            <Download size={12} style={{ marginRight: 4 }} /> Download PDF
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Orders on this date */}
                {selectedOrders.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px", color: "var(--indigo-500)" }}>Medicine Orders</h3>
                    {selectedOrders.map((o) => (
                      <div key={o.id} style={{
                        padding: "12px 16px", background: "var(--bg-card)",
                        borderRadius: "var(--radius-md)", border: "1px solid var(--border)", marginBottom: 8,
                      }}>
                        <div className="flex justify-between items-center">
                          <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>Order {o.id}</div>
                          <span className={`pill pill-${o.status === "processing" ? "processing" : o.status === "delivered" ? "delivered" : "ordered"}`} style={{ fontSize:"0.7rem" }}>{o.status}</span>
                        </div>
                        <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                          {o.totalItems} items · Pharmacy: {o.pharmacyId}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
