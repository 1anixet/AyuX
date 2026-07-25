// MediLink - Lab Report Management
import { useState } from "react";
import { Microscope, Upload, Plus, FileCheck } from "lucide-react";
import { useApp } from "../../context/AppContext";

const REPORT_TYPES = ["Blood Test", "Urine Test", "Radiology", "Pulmonary Function", "Cardiac", "Pathology", "MRI/CT Scan", "Other"];
const MAX_REPORT_BYTES = 10 * 1024 * 1024;
const ALLOWED_REPORT_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export default function LabReports() {
  const { state, dispatch, notify } = useApp();
  const [showUpload, setShowUpload] = useState(false);
  const [filterPatient, setFilterPatient] = useState("");
  const [form, setForm] = useState({
    patientId: state.selectedPatientId || "",
    name: "",
    lab: "",
    date: new Date().toISOString().split("T")[0],
    type: "Blood Test",
    summary: "",
    file: null,
  });

  const filtered = state.labReports.filter(
    (r) => !filterPatient || r.patientId === filterPatient
  );

  function handleAdd(e) {
    e.preventDefault();
    const reportName = form.name.trim();
    const labName = form.lab.trim();

    if (!form.patientId || !reportName || !labName) {
      return notify("Please fill all required fields", "error");
    }
    if (!form.date || new Date(form.date) > new Date()) {
      return notify("Report date cannot be in the future", "error");
    }
    if (!form.file) {
      return notify("Attach the report PDF or image before saving", "error");
    }
    if (!ALLOWED_REPORT_TYPES.includes(form.file.type)) {
      return notify("Only PDF, JPG, PNG, or WebP reports are allowed", "error");
    }
    if (form.file.size > MAX_REPORT_BYTES) {
      return notify("Report file must be 10 MB or smaller", "error");
    }

    const id = "LAB" + String(state.labReports.length + 1).padStart(3, "0");
    dispatch({
      type: "ADD_LAB_REPORT",
      payload: {
        id,
        ...form,
        name: reportName,
        lab: labName,
        fileName: form.file.name,
        fileType: form.file.type,
        fileSize: form.file.size,
        fileStored: false,
        file: undefined,
      },
    });
    notify("Lab report uploaded successfully!", "success");
    setShowUpload(false);
    setForm({ ...form, name: "", lab: "", summary: "", file: null });
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Lab Report Management</h1>
        <p className="page-subtitle">Upload and manage patient diagnostic reports</p>
      </div>

      <div className="flex gap-3 mb-4">
        <select
          id="lab-filter-patient"
          className="form-select"
          style={{ maxWidth: 280 }}
          value={filterPatient}
          onChange={(e) => setFilterPatient(e.target.value)}
        >
          <option value="">All Patients</option>
          {state.patients.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <button
          id="upload-report-btn"
          className="btn btn-primary"
          onClick={() => setShowUpload(true)}
        >
          <Upload size={16} />
          Upload Report
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid-2">
        {filtered.map((r) => {
          const patient = state.patients.find((p) => p.id === r.patientId);
          return (
            <div key={r.id} className="card">
              <div className="flex items-center gap-3 mb-3">
                <div style={{
                  width: 44, height: 44, borderRadius: "var(--radius-md)",
                  background: "rgba(16,185,129,0.12)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Microscope size={20} color="var(--emerald-500)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {r.name}
                  </div>
                  <div className="text-xs">{r.type} · {r.lab}</div>
                </div>
                <span style={{
                  padding: "2px 8px",
                  borderRadius: 99,
                  background: "rgba(16,185,129,0.12)",
                  color: "var(--emerald-400)",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                }}>
                  {new Date(r.date).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}
                </span>
              </div>
              <div style={{
                background: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                padding: "10px 12px",
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
                fontStyle: "italic",
                marginBottom: 10,
              }}>
                {r.summary || "No summary provided"}
              </div>
              <div className="flex items-center gap-2">
                <div className="avatar avatar-sm">{patient?.avatar}</div>
                <span className="text-xs">{patient?.name} · {patient?.id}</span>
                <div style={{ flex: 1 }} />
                <button className="btn btn-ghost btn-sm" style={{ fontSize: "0.75rem" }}>
                  <FileCheck size={13} /> View Full
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="empty-state" style={{ gridColumn: "span 2" }}>
            <div className="empty-state-icon"><Microscope size={24} /></div>
            <p style={{ fontWeight: 600 }}>No lab reports found</p>
            <button className="btn btn-primary btn-sm mt-2" onClick={() => setShowUpload(true)}>
              <Plus size={14} /> Upload First Report
            </button>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="modal-overlay" onClick={() => setShowUpload(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="upload-report-title">
            <div className="modal-header">
              <h2 className="modal-title" id="upload-report-title">Upload Lab Report</h2>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowUpload(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd} className="modal-body">
              <div className="form-group">
                <label className="form-label" htmlFor="lab-patient">Patient</label>
                <select id="lab-patient" className="form-select" required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                  <option value="">— Select patient —</option>
                  {state.patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="lab-name">Report Name</label>
                  <input id="lab-name" className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. HbA1c Report" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lab-type">Report Type</label>
                  <select id="lab-type" className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {REPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="lab-labname">Laboratory</label>
                  <input id="lab-labname" className="form-input" required value={form.lab} onChange={(e) => setForm({ ...form, lab: e.target.value })} placeholder="e.g. Thyrocare" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="lab-date">Date</label>
                  <input id="lab-date" type="date" className="form-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="lab-summary">Summary / Key Findings</label>
                <textarea id="lab-summary" className="form-textarea" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="e.g. HbA1c: 7.2% — Well controlled" />
              </div>

              {/* Demo upload area */}
              <div style={{
                border: "2px dashed var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "24px",
                textAlign: "center",
                color: "var(--text-muted)",
                fontSize: "0.85rem",
                marginBottom: 16,
                cursor: "pointer",
                transition: "var(--transition)",
              }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--teal-500)"}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border)"}
              >
                <Upload size={24} style={{ display: "block", margin: "0 auto 8px" }} />
                Click to upload PDF/Image (demo — metadata saved)
              </div>

              <div className="modal-footer" style={{ padding: "16px 0 0" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowUpload(false)}>Cancel</button>
                <button id="upload-report-submit" type="submit" className="btn btn-primary">Save Report</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
