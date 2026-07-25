// MediLink - Doctor Overview / Dashboard (Enhanced)
import {
  Users, FileText, Microscope, Star, TrendingUp,
  Calendar, Clock, AlertCircle, Activity, Plus
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useCountUp } from "../../hooks/useCountUp";

function StatCard({ label, value, sub, icon: Icon, color, bg, onClick }) {
  const animated = useCountUp(typeof value === "number" ? value : 0);
  return (
    <div className="stat-card" style={{ cursor: onClick ? "pointer" : "default" }} onClick={onClick}>
      <div className="stat-icon" style={{ background: bg }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{typeof value === "number" ? animated.toLocaleString() : value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

export default function DoctorOverview({ setTab }) {
  const { state } = useApp();
  const doc = state.currentDoctor;

  const today = new Date().toISOString().split("T")[0];
  const todayRx = state.prescriptions.filter(
    (p) => p.doctorId === doc.id && p.date === today
  );
  const totalRx = state.prescriptions.filter((p) => p.doctorId === doc.id);
  const activeRx = totalRx.filter((p) => p.status === "active");
  const labCount = state.labReports.filter((r) =>
    state.prescriptions.some((p) => p.patientId === r.patientId && p.doctorId === doc.id)
  ).length;

  const recentPrescriptions = totalRx
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const upcomingFollowUps = totalRx
    .filter((rx) => rx.followUpDate && new Date(rx.followUpDate) >= new Date())
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .slice(0, 4);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div>
      {/* Welcome header */}
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              {greeting()}, {doc.name.split(" ").slice(0,2).join(" ")} 👋
            </h1>
            <p className="page-subtitle">
              {new Date().toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}
              {todayRx.length > 0 && (
                <span style={{ marginLeft: 12, color: "var(--teal-400)", fontWeight: 600 }}>
                  · {todayRx.length} prescription{todayRx.length > 1 ? "s" : ""} issued today
                </span>
              )}
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => setTab("prescriptions")}>
            <Plus size={15} /> New Prescription
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid-4 mb-4">
        <StatCard label="Total Patients"    value={state.patients.length} sub="registered"       icon={Users}     color="#0d9488" bg="rgba(13,148,136,0.12)" onClick={() => setTab("patients")} />
        <StatCard label="Active Rx"         value={activeRx.length}       sub="need follow-up"   icon={Activity}  color="#6366f1" bg="rgba(99,102,241,0.12)" onClick={() => setTab("prescriptions")} />
        <StatCard label="Lab Reports"       value={labCount}               sub="on file"          icon={Microscope}color="#10b981" bg="rgba(16,185,129,0.12)" onClick={() => setTab("reports")} />
        <StatCard label="Health Credits"    value={doc.credits}            sub={`+${doc.creditsThisMonth} this month`} icon={Star} color="#f59e0b" bg="rgba(245,158,11,0.12)" onClick={() => setTab("credits")} />
      </div>

      {/* Main grid */}
      <div className="grid-2" style={{ alignItems: "start" }}>
        {/* Left: Recent Prescriptions */}
        <div className="flex-col gap-4">
          <div className="card">
            <div className="section-header">
              <div className="section-title">
                <FileText size={17} color="var(--teal-400)" />
                Recent Prescriptions
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setTab("prescriptions")}>+ New</button>
            </div>

            {recentPrescriptions.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                <div className="empty-state-icon"><FileText size={22} /></div>
                <p style={{ fontWeight: 600 }}>No prescriptions yet</p>
                <button className="btn btn-primary btn-sm mt-2" onClick={() => setTab("prescriptions")}>Issue First Rx</button>
              </div>
            ) : (
              recentPrescriptions.map((rx) => {
                const patient = state.patients.find((p) => p.id === rx.patientId);
                return (
                  <div key={rx.id} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 12px", background: "var(--bg-input)",
                    borderRadius: "var(--radius-md)", border: "1px solid var(--border-card)",
                    marginBottom: 6, transition: "var(--transition)", cursor: "pointer",
                  }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(13,148,136,0.25)"; e.currentTarget.style.background = "var(--bg-card-hover)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-card)"; e.currentTarget.style.background = "var(--bg-input)"; }}
                    onClick={() => setTab("timeline")}
                  >
                    <div className="avatar avatar-sm">{patient?.avatar || "?"}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {patient?.name || "Unknown"}
                      </div>
                      <div className="text-xs">{rx.diagnosis}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
                      <span className={`pill pill-${rx.status === "ordered" ? "ordered" : rx.status === "delivered" ? "delivered" : rx.status === "completed" ? "completed" : "active"}`} style={{ fontSize: "0.65rem" }}>
                        {rx.status}
                      </span>
                      <span className="text-xs">
                        {new Date(rx.date).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Emergency alert if any */}
          {activeRx.some((rx) => rx.isEmergency) && (
            <div style={{
              padding: "14px 16px",
              background: "rgba(244,63,94,0.08)",
              border: "1px solid rgba(244,63,94,0.25)",
              borderRadius: "var(--radius-lg)",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <AlertCircle size={20} color="var(--rose-500)" style={{ flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, color: "var(--rose-500)", fontSize: "0.9rem" }}>Emergency Prescriptions Active</div>
                <div className="text-xs">Review and ensure these orders are being fulfilled urgently.</div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Credits + Follow-ups */}
        <div className="flex-col gap-4">
          {/* Credits */}
          <div className="card" style={{
            background: "linear-gradient(135deg, rgba(13,148,136,0.07) 0%, rgba(99,102,241,0.07) 100%)",
            cursor: "pointer",
          }} onClick={() => setTab("credits")}>
            <div className="section-header">
              <div className="section-title">
                <Star size={17} color="var(--amber-400)" />
                Health Credits
              </div>
              <span className="demo-badge" style={{
                background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)",
                color: "var(--amber-400)", fontSize: "0.68rem", fontWeight: 700,
                padding: "2px 8px", borderRadius: 99,
              }}>
                Gold Level 🥇
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, margin: "4px 0 10px" }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "2.8rem", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>
                {doc.credits.toLocaleString()}
              </span>
              <span className="text-sm">total pts</span>
              <span style={{ marginLeft: "auto", color: "var(--teal-400)", fontWeight: 700, fontSize: "1rem" }}>
                +{doc.creditsThisMonth} <span className="text-xs" style={{ fontWeight: 400 }}>this month</span>
              </span>
            </div>
            <div className="credits-bar-track">
              <div className="credits-bar-fill" style={{ width: `${Math.min(100, (doc.creditsThisMonth / 200) * 100)}%` }} />
            </div>
            <div className="text-xs mt-1" style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Monthly goal: {doc.creditsThisMonth}/200 pts</span>
              <span style={{ color: "var(--teal-400)" }}>View all →</span>
            </div>
          </div>

          {/* Upcoming Follow-ups */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">
                <Calendar size={17} color="var(--indigo-400)" />
                Follow-up Schedule
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                {upcomingFollowUps.length} upcoming
              </span>
            </div>

            {upcomingFollowUps.length === 0 ? (
              <div className="text-xs" style={{ color: "var(--text-muted)", textAlign: "center", padding: 16 }}>
                No upcoming follow-ups
              </div>
            ) : (
              upcomingFollowUps.map((rx) => {
                const patient = state.patients.find((p) => p.id === rx.patientId);
                const days = Math.ceil((new Date(rx.followUpDate) - new Date()) / 86400000);
                const isUrgent = days <= 2;
                return (
                  <div key={rx.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 10px",
                    background: isUrgent ? "rgba(245,158,11,0.05)" : "var(--bg-input)",
                    borderRadius: "var(--radius-md)",
                    border: `1px solid ${isUrgent ? "rgba(245,158,11,0.2)" : "var(--border-card)"}`,
                    marginBottom: 6,
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                      background: isUrgent ? "rgba(245,158,11,0.12)" : "var(--bg-card)",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    }}>
                      <div style={{ fontWeight: 800, fontSize: "0.95rem", lineHeight: 1, color: isUrgent ? "var(--amber-400)" : "var(--text-primary)" }}>
                        {new Date(rx.followUpDate).getDate()}
                      </div>
                      <div style={{ fontSize: "0.55rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                        {new Date(rx.followUpDate).toLocaleDateString("en-IN", { month: "short" })}
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.82rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {patient?.name || "—"}
                      </div>
                      <div className="text-xs">{rx.diagnosis}</div>
                    </div>
                    <div style={{
                      fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
                      color: isUrgent ? "var(--amber-400)" : "var(--text-muted)",
                    }}>
                      {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days}d`}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
