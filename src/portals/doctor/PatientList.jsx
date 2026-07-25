// MediLink - Patient List & Search for Doctor (with Detail Drawer)
import { useState } from "react";
import { Search, Plus, Phone, Droplets, ChevronRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import PatientDetailDrawer from "./PatientDetailDrawer";

export default function PatientList({ onSelectPatient, onTimeline }) {
  const { state, dispatch, notify } = useApp();
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [drawerPatient, setDrawerPatient] = useState(null);
  const [newPatient, setNewPatient] = useState({
    name: "", mobile: "", dob: "", bloodGroup: "O+", conditions: "", address: "", emergencyContact: ""
  });

  const filtered = state.patients.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.mobile.includes(query) ||
      p.id.toLowerCase().includes(query.toLowerCase())
  );

  function handleAdd(e) {
    e.preventDefault();
    const trimmedName = newPatient.name.trim();
    const trimmedMobile = newPatient.mobile.trim();
    const dob = new Date(newPatient.dob);
    const today = new Date();

    if (!trimmedName) return notify("Enter the patient's full name", "error");
    if (!/^\d{10}$/.test(trimmedMobile)) return notify("Enter a valid 10-digit mobile number", "error");
    if (state.patients.some((p) => p.mobile === trimmedMobile)) {
      return notify("A patient with this mobile number already exists", "error");
    }
    if (!newPatient.dob || dob > today) return notify("Enter a valid date of birth", "error");

    const id = "PAT" + String(Date.now()).slice(-4);
    const patient = {
      id,
      name: trimmedName,
      mobile: trimmedMobile,
      dob: newPatient.dob,
      bloodGroup: newPatient.bloodGroup,
      conditions: newPatient.conditions.split(",").map((c) => c.trim()).filter(Boolean),
      avatar: trimmedName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(),
      address: newPatient.address.trim(),
      emergencyContact: newPatient.emergencyContact.trim(),
    };
    dispatch({ type: "ADD_PATIENT", payload: patient });
    notify(`✅ Patient ${patient.name} registered successfully!`, "success");
    setShowAdd(false);
    setNewPatient({ name:"", mobile:"", dob:"", bloodGroup:"O+", conditions:"", address:"", emergencyContact:"" });
    if (onSelectPatient) onSelectPatient(patient);
  }

  function openDrawer(p) {
    dispatch({ type: "SELECT_PATIENT", payload: p.id });
    setDrawerPatient(p);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Patient Registry</h1>
        <p className="page-subtitle">Search by name, mobile number, or patient ID · Click any patient to view details</p>
      </div>

      {/* Search + Add */}
      <div className="flex gap-3 mb-4">
        <div className="search-bar" style={{ flex: 1 }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            id="patient-search-input"
            placeholder="Search by name, mobile, or patient ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search patients"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-muted)", fontSize:"1rem", lineHeight:1, padding:0 }}
            >
              ×
            </button>
          )}
        </div>
        <button id="add-patient-btn" className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> New Patient
        </button>
      </div>

      {/* Result count */}
      {query && (
        <div className="text-xs mb-3" style={{ color:"var(--text-muted)" }}>
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "{query}"
        </div>
      )}

      {/* Patient list */}
      <div className="flex-col gap-2">
        {filtered.map((p) => {
          const rxCount = state.prescriptions.filter((rx) => rx.patientId === p.id).length;
          const hasActive = state.prescriptions.some((rx) => rx.patientId === p.id && rx.status === "active");
          return (
            <div
              key={p.id}
              id={`patient-item-${p.id}`}
              className={`patient-list-item ${state.selectedPatientId === p.id ? "selected" : ""}`}
              onClick={() => openDrawer(p)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && openDrawer(p)}
            >
              {/* Avatar */}
              <div style={{ position:"relative" }}>
                <div className="avatar avatar-md">{p.avatar}</div>
                {hasActive && (
                  <div style={{
                    position:"absolute", bottom:0, right:0,
                    width:10, height:10, borderRadius:"50%",
                    background:"var(--emerald-500)", border:"2px solid var(--bg-secondary)",
                  }} title="Has active prescription" />
                )}
              </div>

              {/* Info */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:"0.9rem" }}>{p.name}</div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs">
                    <Phone size={10} style={{ display:"inline", marginRight:3, verticalAlign:"middle" }} />
                    {p.mobile}
                  </span>
                  <span className="text-xs" style={{ color:"var(--text-muted)" }}>{p.id}</span>
                </div>
              </div>

              {/* Conditions */}
              <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5 }}>
                <div className="flex gap-2 items-center">
                  <span style={{ fontSize:"0.72rem", color:"var(--rose-500)", display:"flex", alignItems:"center", gap:3 }}>
                    <Droplets size={10} />{p.bloodGroup}
                  </span>
                </div>
                <div className="flex gap-1" style={{ flexWrap:"wrap", justifyContent:"flex-end" }}>
                  {p.conditions.slice(0,2).map((c) => (
                    <span key={c} className="condition-tag">{c}</span>
                  ))}
                  {p.conditions.length > 2 && (
                    <span className="condition-tag">+{p.conditions.length-2}</span>
                  )}
                </div>
              </div>

              {/* Rx count */}
              <div style={{ textAlign:"right", fontSize:"0.75rem", color:"var(--text-muted)", flexShrink:0, minWidth:50 }}>
                {rxCount} Rx
              </div>

              <ChevronRight size={15} color="var(--text-muted)" />
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon"><Search size={24} /></div>
            <p style={{ fontWeight:600 }}>No patients found</p>
            <p className="text-xs">Try a different search term or register a new patient</p>
            <button className="btn btn-primary btn-sm mt-2" onClick={() => setShowAdd(true)}>
              <Plus size={14} /> Register Patient
            </button>
          </div>
        )}
      </div>

      {/* ── Patient Detail Drawer ── */}
      {drawerPatient && (
        <PatientDetailDrawer
          patient={drawerPatient}
          onClose={() => setDrawerPatient(null)}
          onNewRx={(p) => {
            dispatch({ type: "SELECT_PATIENT", payload: p.id });
            if (onSelectPatient) onSelectPatient(p);
          }}
          onTimeline={(p) => {
            dispatch({ type: "SELECT_PATIENT", payload: p.id });
            if (onTimeline) onTimeline(p);
          }}
        />
      )}

      {/* ── Add Patient Modal ── */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="add-patient-title">
            <div className="modal-header">
              <h2 className="modal-title" id="add-patient-title">Register New Patient</h2>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd} className="modal-body">
              <div className="form-group">
                <label className="form-label" htmlFor="np-name">Full Name *</label>
                <input id="np-name" className="form-input" required value={newPatient.name}
                  onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                  placeholder="e.g. Sunita Rao" />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="np-mobile">Mobile *</label>
                  <input id="np-mobile" className="form-input" required pattern="\d{10}" value={newPatient.mobile}
                    onChange={(e) => setNewPatient({ ...newPatient, mobile: e.target.value })}
                    placeholder="10-digit mobile" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="np-dob">Date of Birth *</label>
                  <input id="np-dob" type="date" className="form-input" required value={newPatient.dob}
                    onChange={(e) => setNewPatient({ ...newPatient, dob: e.target.value })} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="np-bg">Blood Group</label>
                  <select id="np-bg" className="form-select" value={newPatient.bloodGroup}
                    onChange={(e) => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}>
                    {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(g=><option key={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="np-cond">Conditions (comma-separated)</label>
                  <input id="np-cond" className="form-input" value={newPatient.conditions}
                    onChange={(e) => setNewPatient({ ...newPatient, conditions: e.target.value })}
                    placeholder="Diabetes, Hypertension" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="np-addr">Address</label>
                <input id="np-addr" className="form-input" value={newPatient.address}
                  onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  placeholder="Full address" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="np-emg">Emergency Contact</label>
                <input id="np-emg" className="form-input" value={newPatient.emergencyContact}
                  onChange={(e) => setNewPatient({ ...newPatient, emergencyContact: e.target.value })}
                  placeholder="Name — mobile number" />
              </div>
              <div className="modal-footer" style={{ padding:"16px 0 0" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
                <button id="add-patient-submit" type="submit" className="btn btn-primary">
                  <Plus size={15} /> Register Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
