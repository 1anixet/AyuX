// MediLink - Doctor Portal Wrapper
import { useState } from "react";
import DoctorSidebar from "./DoctorSidebar";
import DoctorOverview from "./DoctorOverview";
import PatientList from "./PatientList";
import PrescriptionBuilder from "./PrescriptionBuilder";
import TreatmentTimeline from "./TreatmentTimeline";
import LabReports from "./LabReports";
import DoctorCredits from "./DoctorCredits";

export default function DoctorPortal() {
  const [activeTab, setActiveTab] = useState("overview");

  const tabMap = {
    overview:      <DoctorOverview setTab={setActiveTab} />,
    patients:      <PatientList 
                     onSelectPatient={() => setActiveTab("prescriptions")} 
                     onTimeline={() => setActiveTab("timeline")} 
                   />,
    prescriptions: <PrescriptionBuilder />,
    timeline:      <TreatmentTimeline />,
    reports:       <LabReports />,
    credits:       <DoctorCredits />,
  };

  return (
    <div className="page-grid">
      <DoctorSidebar activeTab={activeTab} setTab={setActiveTab} />
      <main className="main-content">
        {tabMap[activeTab] || tabMap.overview}
      </main>
    </div>
  );
}
