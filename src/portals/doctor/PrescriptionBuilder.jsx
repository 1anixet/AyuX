// MediLink - Digital Prescription Builder
import { useState } from "react";
import { Plus, Trash2, AlertCircle, Check } from "lucide-react";
import { useApp } from "../../context/AppContext";

const TIMING_SLOTS = ["Morning", "Afternoon", "Evening", "Night"];
const DURATION_OPTIONS = [
  "3 days", "5 days", "7 days", "10 days", "14 days",
  "21 days", "30 days", "45 days", "60 days", "As needed"
];

function getDurationDays(duration) {
  if (duration === "As needed") return 1;
  const match = duration.match(/^(\d+)\s+days?$/i);
  return match ? Number(match[1]) : 1;
}

function getDailyDoseCount(medicine) {
  return [medicine.morning, medicine.afternoon, medicine.evening, medicine.night].filter(Boolean).length;
}

function MedicineDosageRow({ entry, medicines, onChange, onRemove }) {
  return (
    <div style={{
      background: "var(--bg-input)",
      border: "1px solid var(--border-card)",
      borderRadius: "var(--radius-md)",
      padding: "14px",
      marginBottom: 10,
    }}>
      <div className="flex items-center gap-3 mb-3">
        <select
          className="form-select"
          value={entry.medicineId}
          onChange={(e) => {
            const med = medicines.find((m) => m.id === e.target.value);
            onChange({ ...entry, medicineId: e.target.value, name: med?.name || "" });
          }}
          style={{ flex: 1 }}
          aria-label="Select medicine"
        >
          <option value="">— Select Medicine —</option>
          {medicines.map((m) => (
            <option key={m.id} value={m.id}>{m.name} ({m.category})</option>
          ))}
        </select>
        <button className="btn btn-danger btn-icon btn-sm" onClick={onRemove} aria-label="Remove medicine">
          <Trash2 size={14} />
        </button>
      </div>

      {/* Timing checkboxes */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 12 }}>
        {TIMING_SLOTS.map((slot) => {
          const key = slot.toLowerCase();
          return (
            <label
              key={slot}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 5,
                cursor: "pointer",
              }}
            >
              <div
                className={`check-toggle ${entry[key] ? "checked" : ""}`}
                onClick={() => onChange({ ...entry, [key]: !entry[key] })}
                role="checkbox"
                aria-checked={entry[key]}
                tabIndex={0}
                onKeyDown={(e) => e.key === " " && onChange({ ...entry, [key]: !entry[key] })}
              >
                {entry[key] && <Check size={14} />}
              </div>
              <span className="text-xs">{slot}</span>
            </label>
          );
        })}
      </div>

      {/* Food timing & Duration */}
      <div className="grid-2" style={{ gap: 10 }}>
        <div>
          <div className="form-label" style={{ marginBottom: 6 }}>Food Timing</div>
          <div className="flex gap-2">
            {["Before Food", "After Food"].map((ft) => (
              <button
                key={ft}
                className={`btn btn-sm ${entry.beforeFood === (ft === "Before Food") ? "btn-primary" : "btn-secondary"}`}
                style={{ flex: 1, fontSize: "0.75rem" }}
                onClick={() => onChange({ ...entry, beforeFood: ft === "Before Food" })}
                type="button"
              >
                {ft}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="form-label" style={{ marginBottom: 6 }}>Duration</div>
          <select
            className="form-select"
            value={entry.duration}
            onChange={(e) => onChange({ ...entry, duration: e.target.value })}
          >
            {DURATION_OPTIONS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

export default function PrescriptionBuilder() {
  const { state, dispatch, notify } = useApp();

  const [selectedPatientId, setSelectedPatientId] = useState(state.selectedPatientId || "");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [isEmergency, setIsEmergency] = useState(false);
  const [singleUse, setSingleUse] = useState(false);
  const [medicines, setMedicines] = useState([
    { medicineId: "", name: "", morning: false, afternoon: false, evening: false, night: false, beforeFood: true, duration: "7 days", qty: 0 }
  ]);
  const [submitted, setSubmitted] = useState(false);

  function addMedicine() {
    setMedicines([...medicines, { medicineId: "", name: "", morning: false, afternoon: false, evening: false, night: false, beforeFood: true, duration: "7 days", qty: 0 }]);
  }

  function updateMedicine(idx, val) {
    const updated = [...medicines];
    updated[idx] = val;
    setMedicines(updated);
  }

  function removeMedicine(idx) {
    setMedicines(medicines.filter((_, i) => i !== idx));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!selectedPatientId) return notify("Please select a patient", "error");
    if (!diagnosis.trim()) return notify("Please enter a diagnosis", "error");
    if (medicines.length === 0) return notify("Add at least one medicine", "error");
    if (medicines.some((m) => !m.medicineId)) return notify("Please select a medicine for each row", "error");
    if (medicines.some((m) => getDailyDoseCount(m) === 0)) {
      return notify("Each medicine needs at least one dose timing", "error");
    }

    const selectedMedicineIds = medicines.map((m) => m.medicineId);
    const hasDuplicateMedicine = selectedMedicineIds.some(
      (id, idx) => selectedMedicineIds.indexOf(id) !== idx
    );
    if (hasDuplicateMedicine) {
      return notify("Remove duplicate medicines before issuing the prescription", "error");
    }

    const id = "RX" + String(state.prescriptions.length + 1).padStart(3, "0");
    const rx = {
      id,
      patientId: selectedPatientId,
      doctorId: state.currentDoctor.id,
      date: new Date().toISOString().split("T")[0],
      diagnosis,
      isEmergency,
      singleUse,
      status: "active",
      notes,
      followUpDate,
      medicines: medicines.map((m) => ({
        ...m,
        qty: getDailyDoseCount(m) * getDurationDays(m.duration),
      })),
      orderId: null,
    };

    dispatch({ type: "ADD_PRESCRIPTION", payload: rx });
    dispatch({ type: "SELECT_PATIENT", payload: selectedPatientId });

    // Award credits
    const newCredits = state.currentDoctor.credits + 15;
    const newMonthly = state.currentDoctor.creditsThisMonth + 15;
    dispatch({
      type: "SET_DOCTOR",
      payload: { ...state.currentDoctor, credits: newCredits, creditsThisMonth: newMonthly },
    });

    notify(`✅ Prescription ${id} issued successfully! +15 Health Credits`, "success");
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDiagnosis("");
      setNotes("");
      setFollowUpDate("");
      setMedicines([{ medicineId: "", name: "", morning: false, afternoon: false, evening: false, night: false, beforeFood: true, duration: "7 days", qty: 0 }]);
    }, 3000);
  }

  const selectedPatient = state.patients.find((p) => p.id === selectedPatientId);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Digital Prescription Builder</h1>
        <p className="page-subtitle">Issue a secure digital prescription with dosage matrix</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid-2" style={{ alignItems: "start" }}>
          {/* Left Column */}
          <div className="flex-col gap-4">
            {/* Patient Selection */}
            <div className="card">
              <div className="section-title mb-3">
                Patient Information
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rx-patient">Select Patient</label>
                <select
                  id="rx-patient"
                  className="form-select"
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  required
                >
                  <option value="">— Select a patient —</option>
                  {state.patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.mobile})</option>
                  ))}
                </select>
              </div>
              {selectedPatient && (
                <div style={{
                  background: "var(--bg-input)",
                  borderRadius: "var(--radius-md)",
                  padding: "12px",
                  border: "1px solid var(--border-card)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}>
                  <div className="avatar avatar-md">{selectedPatient.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{selectedPatient.name}</div>
                    <div className="text-xs mb-1">{selectedPatient.id} · DOB: {selectedPatient.dob}</div>
                    <div className="flex gap-1">
                      {selectedPatient.conditions.map((c) => <span key={c} className="condition-tag">{c}</span>)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Diagnosis */}
            <div className="card">
              <div className="section-title mb-3">Consultation Details</div>
              <div className="form-group">
                <label className="form-label" htmlFor="rx-diagnosis">Diagnosis / Clinical Impression</label>
                <input
                  id="rx-diagnosis"
                  className="form-input"
                  placeholder="e.g. Type 2 Diabetes Mellitus with mild Hypertension"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rx-notes">Doctor's Notes & Advice</label>
                <textarea
                  id="rx-notes"
                  className="form-textarea"
                  placeholder="e.g. Monitor blood sugar daily. Avoid refined sugars..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="rx-followup">Follow-up Date</label>
                  <input
                    id="rx-followup"
                    type="date"
                    className="form-input"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <label className="form-label" style={{ marginBottom: 6 }}>Prescription Flags</label>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.85rem" }}>
                    <input type="checkbox" checked={isEmergency} onChange={(e) => setIsEmergency(e.target.checked)} id="rx-emergency" />
                    <span style={{ color: "var(--rose-500)", fontWeight: 600 }}>
                      <AlertCircle size={13} style={{ display:"inline", marginRight:4, verticalAlign:"middle" }} />
                      Emergency
                    </span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.85rem" }}>
                    <input type="checkbox" checked={singleUse} onChange={(e) => setSingleUse(e.target.checked)} id="rx-single" />
                    <span>Single-Use Prescription</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Medicines */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Medicine List</div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addMedicine}>
                <Plus size={14} /> Add Medicine
              </button>
            </div>

            {medicines.map((entry, idx) => (
              <MedicineDosageRow
                key={idx}
                entry={entry}
                medicines={state.medicines}
                onChange={(val) => updateMedicine(idx, val)}
                onRemove={() => removeMedicine(idx)}
              />
            ))}

            {medicines.length === 0 && (
              <div className="empty-state" style={{ padding: 24 }}>
                <p>No medicines added yet</p>
                <button type="button" className="btn btn-primary btn-sm mt-2" onClick={addMedicine}>
                  <Plus size={14} /> Add Medicine
                </button>
              </div>
            )}

            <hr className="divider" />

            <button
              id="submit-prescription-btn"
              type="submit"
              className="btn btn-primary w-full btn-lg"
              disabled={submitted}
            >
              {submitted ? (
                <>
                  <Check size={18} /> Prescription Issued!
                </>
              ) : (
                "Issue Digital Prescription"
              )}
            </button>
            <div className="text-xs mt-2" style={{ textAlign: "center", color: "var(--text-muted)" }}>
              Prescription will be signed by {state.currentDoctor.name} · Reg No: {state.currentDoctor.regNo}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
