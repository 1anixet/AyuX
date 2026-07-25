// MediLink - Doctor Health Credits Dashboard
import { Star, TrendingUp, Award, Zap, CheckCircle } from "lucide-react";
import { useApp } from "../../context/AppContext";

const MILESTONES = [
  { points: 500,  label: "Silver",   color: "#94a3b8", icon: "🥈" },
  { points: 1000, label: "Gold",     color: "#f59e0b", icon: "🥇" },
  { points: 2500, label: "Platinum", color: "#38bdf8", icon: "💎" },
  { points: 5000, label: "Diamond",  color: "#a78bfa", icon: "🔮" },
];

const ACTIONS = [
  { label: "Issue Digital Prescription",    points: 15, icon: "📋" },
  { label: "Upload Lab Report",             points: 10, icon: "🔬" },
  { label: "Complete Follow-up",            points: 25, icon: "📅" },
  { label: "Emergency Order Dispatch",      points: 20, icon: "🚨" },
  { label: "Patient Registration",          points: 5,  icon: "👤" },
];

export default function DoctorCredits() {
  const { state } = useApp();
  const doc = state.currentDoctor;
  const totalCredits = doc.credits;

  const currentMilestone = MILESTONES.slice().reverse().find((m) => totalCredits >= m.points) || null;
  const nextMilestone = MILESTONES.find((m) => totalCredits < m.points);
  const progress = nextMilestone
    ? ((totalCredits - (currentMilestone?.points || 0)) / (nextMilestone.points - (currentMilestone?.points || 0))) * 100
    : 100;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Health Credits</h1>
        <p className="page-subtitle">Earn rewards for maintaining comprehensive digital patient records</p>
      </div>

      {/* Credits Hero */}
      <div style={{
        background: "linear-gradient(135deg, rgba(13,148,136,0.15) 0%, rgba(99,102,241,0.15) 100%)",
        border: "1px solid rgba(13,148,136,0.2)",
        borderRadius: "var(--radius-xl)",
        padding: "28px 32px",
        display: "flex",
        alignItems: "center",
        gap: 32,
        marginBottom: 24,
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", right: 0, top: 0, bottom: 0,
          width: "40%",
          background: "radial-gradient(circle at right center, rgba(13,148,136,0.12), transparent 70%)",
        }} />
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          background: "linear-gradient(135deg,#f59e0b,#d97706)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2rem", flexShrink: 0,
          boxShadow: "0 0 32px rgba(245,158,11,0.4)",
        }}>
          {currentMilestone?.icon || "⭐"}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>
            {doc.name} · {currentMilestone?.label || "Starter"} Level
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "3rem", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>
            {totalCredits.toLocaleString()}
          </div>
          <div className="text-sm">Total Health Credits</div>

          {nextMilestone && (
            <div style={{ marginTop: 14 }}>
              <div className="flex justify-between text-xs mb-1">
                <span>{currentMilestone?.label || "Start"}</span>
                <span style={{ color: "var(--text-accent)" }}>
                  {nextMilestone.points - totalCredits} pts to {nextMilestone.label} {nextMilestone.icon}
                </span>
              </div>
              <div className="credits-bar-track">
                <div className="credits-bar-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div className="text-xs mb-1">This Month</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 800, color: "var(--teal-400)" }}>
            +{doc.creditsThisMonth}
          </div>
          <div className="text-xs">points earned</div>
        </div>
      </div>

      <div className="grid-2">
        {/* How to Earn */}
        <div className="card">
          <div className="section-title mb-4">
            <Zap size={17} color="var(--amber-400)" />
            How to Earn Credits
          </div>
          <div className="flex-col gap-2">
            {ACTIONS.map((a) => (
              <div key={a.label} style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 14px",
                background: "var(--bg-input)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-card)",
              }}>
                <span style={{ fontSize: "1.2rem" }}>{a.icon}</span>
                <span style={{ flex: 1, fontSize: "0.875rem" }}>{a.label}</span>
                <span style={{ fontWeight: 800, color: "var(--teal-400)", fontSize: "0.9rem" }}>+{a.points} pts</span>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones */}
        <div className="card">
          <div className="section-title mb-4">
            <Award size={17} color="var(--indigo-400)" />
            Milestone Levels
          </div>
          <div className="flex-col gap-3">
            {MILESTONES.map((m) => {
              const achieved = totalCredits >= m.points;
              return (
                <div key={m.label} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "12px 14px",
                  background: achieved ? "rgba(13,148,136,0.07)" : "var(--bg-input)",
                  borderRadius: "var(--radius-md)",
                  border: `1px solid ${achieved ? "rgba(13,148,136,0.25)" : "var(--border-card)"}`,
                }}>
                  <span style={{ fontSize: "1.5rem" }}>{m.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: m.color }}>{m.label}</div>
                    <div className="text-xs">{m.points.toLocaleString()} credits required</div>
                  </div>
                  {achieved ? (
                    <CheckCircle size={20} color="var(--emerald-500)" />
                  ) : (
                    <span className="text-xs">{(m.points - totalCredits).toLocaleString()} to go</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
