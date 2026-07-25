import { useState } from "react";
import { Shield, Users, Building2, Package, Activity, AlertTriangle, Settings, ChevronRight } from "lucide-react";
import { useApp } from "../../context/AppContext";

function AdminSidebar({ activeTab, setTab }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Activity },
    { id: "doctors", label: "Doctor Verification", icon: Shield },
    { id: "patients", label: "Patient Management", icon: Users },
    { id: "pharmacy", label: "Pharmacy & Inventory", icon: Building2 },
    { id: "orders", label: "Order Management", icon: Package },
    { id: "alerts", label: "Platform Alerts", icon: AlertTriangle },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="card" style={{ marginBottom: 16, padding: "14px 12px" }}>
        <div className="flex items-center gap-3">
          <div style={{ width: 44, height: 44, borderRadius: 8, background: "linear-gradient(135deg,#eab308,#ca8a04)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={22} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>AyuX Admin</div>
            <div className="text-xs">System Control Center</div>
          </div>
        </div>
      </div>
      <div className="sidebar-section-label">Management</div>
      {navItems.map(({ id, label, icon: Icon }) => (
        <button key={id} className={`sidebar-item ${activeTab === id ? "active" : ""}`} onClick={() => setTab(id)}>
          <Icon size={17} /> {label}
        </button>
      ))}
    </aside>
  );
}

export default function AdminPortal() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", minHeight: "calc(100vh - 64px)" }}>
      <AdminSidebar activeTab={activeTab} setTab={setActiveTab} />
      <div className="main-content">
        <div className="page-header">
          <h1 className="page-title">
            {activeTab === "dashboard" ? "System Dashboard" : 
             activeTab === "doctors" ? "Doctor Verification" : 
             activeTab === "patients" ? "Patient Management" :
             activeTab === "pharmacy" ? "Warehouse Management" :
             activeTab === "orders" ? "Order Management" :
             activeTab === "alerts" ? "Platform Alerts" : "Settings"}
          </h1>
          <p className="page-subtitle">Monitor and manage the entire healthcare ecosystem</p>
        </div>

        {activeTab === "dashboard" && (
          <div className="grid-3 mb-4">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "rgba(13,148,136,0.12)" }}><Shield size={22} color="#0d9488" /></div>
              <div><div className="stat-label">Total Doctors</div><div className="stat-value">{state.doctors.length}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "rgba(99,102,241,0.12)" }}><Users size={22} color="#6366f1" /></div>
              <div><div className="stat-label">Total Patients</div><div className="stat-value">{state.patients.length}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "rgba(16,185,129,0.12)" }}><Package size={22} color="#10b981" /></div>
              <div><div className="stat-label">Total Orders</div><div className="stat-value">{state.orders.length}</div></div>
            </div>
          </div>
        )}

        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Activity size={24} /></div>
            <p style={{ fontWeight: 600 }}>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Module Under Construction</p>
            <p className="text-xs">This section is part of Phase 3 implementation.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
