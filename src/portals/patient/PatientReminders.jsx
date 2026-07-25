// MediLink - Patient Dose Reminders & Follow-up Schedule
import { Bell, Sun, Coffee, Sunset, Moon, Calendar, CheckCircle } from "lucide-react";
import { useApp } from "../../context/AppContext";

const SLOTS = [
  { key: "morning",   label: "Morning",   icon: Sun,     time: "7:00 AM",  color: "#f59e0b" },
  { key: "afternoon", label: "Afternoon", icon: Coffee,  time: "1:00 PM",  color: "#10b981" },
  { key: "evening",   label: "Evening",   icon: Sunset,  time: "6:00 PM",  color: "#6366f1" },
  { key: "night",     label: "Night",     icon: Moon,    time: "9:00 PM",  color: "#38bdf8" },
];

export default function PatientReminders() {
  const { state } = useApp();
  const p = state.currentPatient;

  const activeRx = state.prescriptions.filter(
    (rx) => rx.patientId === p.id && rx.status === "active"
  );

  // Build dose schedule
  const schedule = SLOTS.map((slot) => {
    const meds = [];
    activeRx.forEach((rx) => {
      rx.medicines.forEach((m) => {
        if (m[slot.key]) {
          meds.push({
            name: m.name,
            beforeFood: m.beforeFood,
            rxId: rx.id,
            diagnosis: rx.diagnosis,
          });
        }
      });
    });
    return { ...slot, meds };
  });

  const followUps = state.prescriptions
    .filter((rx) => rx.patientId === p.id && rx.followUpDate)
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reminders & Schedule</h1>
        <p className="page-subtitle">Your daily dose schedule and upcoming follow-ups</p>
      </div>

      {/* Today's Dose Schedule */}
      <div className="section-title mb-4">
        <Bell size={17} color="var(--teal-400)" />
        Today's Dose Schedule
        <span style={{ fontSize:"0.75rem", fontWeight:500, color:"var(--text-muted)", marginLeft:8 }}>
          {new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long" })}
        </span>
      </div>

      <div className="grid-2 mb-4">
        {schedule.map((slot) => (
          <div key={slot.key} className="card" style={{
            borderLeft: slot.meds.length > 0 ? `3px solid ${slot.color}` : undefined,
          }}>
            <div className="flex items-center gap-3 mb-3">
              <div style={{
                width: 40, height: 40, borderRadius: "var(--radius-md)",
                background: `${slot.color}22`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <slot.icon size={20} color={slot.color} />
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>{slot.label}</div>
                <div className="text-xs">{slot.time}</div>
              </div>
              <div style={{ marginLeft: "auto" }}>
                {slot.meds.length > 0 ? (
                  <span style={{
                    padding: "2px 8px",
                    borderRadius: 99,
                    background: `${slot.color}22`,
                    color: slot.color,
                    fontSize: "0.72rem",
                    fontWeight: 700,
                  }}>
                    {slot.meds.length} med{slot.meds.length > 1 ? "s" : ""}
                  </span>
                ) : (
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>No meds</span>
                )}
              </div>
            </div>

            {slot.meds.length > 0 ? (
              slot.meds.map((med, i) => (
                <div key={i} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 10px",
                  background: "var(--bg-input)",
                  borderRadius: "var(--radius-sm)",
                  marginBottom: 6,
                  border: "1px solid var(--border-card)",
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: "50%",
                    background: slot.color, flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.82rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {med.name}
                    </div>
                    <div className="text-xs">{med.beforeFood ? "Before food" : "After food"}</div>
                  </div>
                  <button
                    style={{
                      background: "transparent", border: "1px solid var(--border)", borderRadius: 6,
                      padding: "3px 7px", cursor: "pointer", fontSize: "0.72rem", color: "var(--text-muted)",
                      transition: "var(--transition)", display:"flex", alignItems:"center", gap:4,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--teal-500)"; e.currentTarget.style.color = "var(--teal-400)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}
                    onClick={() => {}}
                  >
                    <CheckCircle size={11} /> Taken
                  </button>
                </div>
              ))
            ) : (
              <div className="text-xs" style={{ color: "var(--text-muted)", textAlign: "center", padding: 8 }}>
                Nothing scheduled for {slot.label.toLowerCase()}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Follow-ups */}
      <div className="card">
        <div className="section-title mb-4">
          <Calendar size={17} color="var(--indigo-400)" />
          Upcoming Follow-ups
        </div>

        {followUps.length === 0 ? (
          <div className="text-xs" style={{ color: "var(--text-muted)", textAlign: "center", padding: 16 }}>
            No follow-ups scheduled
          </div>
        ) : (
          followUps.map((rx) => {
            const doc = state.doctors.find((d) => d.id === rx.doctorId);
            const days = Math.ceil((new Date(rx.followUpDate) - new Date()) / 86400000);
            const isOverdue = days < 0;
            const isToday = days === 0;
            const isSoon = days > 0 && days <= 3;

            return (
              <div key={rx.id} style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "12px 14px",
                background: isToday ? "rgba(13,148,136,0.08)" : "var(--bg-input)",
                borderRadius: "var(--radius-md)",
                border: `1px solid ${isOverdue ? "rgba(244,63,94,0.2)" : isToday ? "rgba(13,148,136,0.3)" : "var(--border-card)"}`,
                marginBottom: 8,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: "var(--radius-md)",
                  background: isOverdue ? "rgba(244,63,94,0.12)" : isToday ? "rgba(13,148,136,0.12)" : "var(--bg-card)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", lineHeight: 1, color: isOverdue ? "var(--rose-500)" : isToday ? "var(--teal-400)" : "var(--text-primary)" }}>
                    {new Date(rx.followUpDate).getDate()}
                  </div>
                  <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>
                    {new Date(rx.followUpDate).toLocaleDateString("en-IN", { month: "short" })}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.85rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {rx.diagnosis}
                  </div>
                  <div className="text-xs">Dr. {doc?.name} · {doc?.specialization}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    color: isOverdue ? "var(--rose-500)" : isToday ? "var(--teal-400)" : isSoon ? "var(--amber-400)" : "var(--text-secondary)",
                  }}>
                    {isOverdue ? `${Math.abs(days)}d overdue` : isToday ? "Today!" : `in ${days} day${days > 1 ? "s" : ""}`}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
