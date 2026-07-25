// MediLink - Root Application
import { AppProvider, useApp } from "./context/AppContext";
import LoginPage from "./LoginPage";
import TopNav from "./components/TopNav";
import Notification from "./components/Notification";
import DoctorPortal from "./portals/doctor/DoctorPortal";
import PatientPortal from "./portals/patient/PatientPortal";
import PharmacyPortal from "./portals/pharmacy/PharmacyPortal";
import AdminPortal from "./portals/admin/AdminPortal";

function AppContent() {
  const { state, dispatch } = useApp();

  function handleLogin(role, user) {
    dispatch({ type: "LOGIN", payload: { role, user } });
  }

  if (!state.isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-wrapper">
      <TopNav onLogout={() => dispatch({ type: "LOGOUT" })} />
      <div className="content-wrapper">
        {state.role === "doctor"   && <DoctorPortal />}
        {state.role === "patient"  && <PatientPortal />}
        {state.role === "pharmacy" && <PharmacyPortal />}
        {state.role === "admin"    && <AdminPortal />}
      </div>
      <Notification />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
