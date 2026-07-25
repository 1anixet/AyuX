// MediLink - Patient Portal Wrapper
import { useState } from "react";
import PatientSidebar from "./PatientSidebar";
import PatientDashboard from "./PatientDashboard";
import PatientPrescriptions from "./PatientPrescriptions";
import PatientOrders from "./PatientOrders";
import PatientReminders from "./PatientReminders";
import { useApp } from "../../context/AppContext";
import { Microscope } from "lucide-react";

function PatientLabReports() {
  const { state } = useApp();
  const p = state.currentPatient;
  const reports = state.labReports.filter((r) => r.patientId === p.id);
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Lab Reports</h1>
        <p className="page-subtitle">Diagnostic reports attached to your health records</p>
      </div>
      {reports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Microscope size={24} /></div>
          <p style={{ fontWeight: 600 }}>No lab reports yet</p>
          <p className="text-xs">Your doctor will upload your reports here</p>
        </div>
      ) : (
        <div className="grid-2">
          {reports.map((r) => (
            <div key={r.id} className="card">
              <div className="flex items-center gap-3 mb-3">
                <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(16,185,129,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Microscope size={20} color="var(--emerald-500)" />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{r.name}</div>
                  <div className="text-xs">{r.type} · {r.lab}</div>
                </div>
              </div>
              <div style={{ background: "var(--bg-input)", borderRadius: "var(--radius-sm)", padding: "10px 12px", fontSize: "0.82rem", color: "var(--text-secondary)", fontStyle: "italic" }}>
                {r.summary || "No summary available"}
              </div>
              <div className="text-xs mt-2">{new Date(r.date).toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PatientPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const tabMap = {
    dashboard:     <PatientDashboard setTab={setActiveTab} />,
    prescriptions: <PatientPrescriptions setTab={setActiveTab} />,
    orders:        <PatientOrders />,
    tracking:      <PatientOrders />,
    reports:       <PatientLabReports />,
    reminders:     <PatientReminders />,
  };

  return (
    <div className="page-grid">
      <PatientSidebar activeTab={activeTab} setTab={setActiveTab} />
      <main className="main-content">
        {tabMap[activeTab] || tabMap.dashboard}
      </main>
    </div>
  );
}
