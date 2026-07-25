// MediLink - Global App State Context
import { createContext, useContext, useReducer, useCallback } from "react";
import {
  doctors,
  patients,
  medicines,
  initialPrescriptions,
  initialOrders,
  labReports,
} from "../data/store";

const AppContext = createContext(null);

const initialState = {
  isLoggedIn: false,
  loggedInUser: null,
  role: "doctor", // "doctor" | "patient" | "pharmacy"
  currentDoctor: doctors[0],
  currentPatient: patients[0],
  doctors,
  patients,
  medicines,
  prescriptions: initialPrescriptions,
  orders: initialOrders,
  labReports,
  selectedPatientId: null,
  notification: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "LOGIN":
      return {
        ...state,
        isLoggedIn: true,
        loggedInUser: action.payload.user,
        role: action.payload.role,
        currentDoctor: action.payload.role === "doctor"
          ? (doctors.find(d => d.id === action.payload.user.id) || doctors[0])
          : state.currentDoctor,
        currentPatient: action.payload.role === "patient"
          ? (patients.find(p => p.id === action.payload.user.id) || patients[0])
          : state.currentPatient,
      };
    case "LOGOUT":
      return { ...initialState };
    case "SET_DOCTOR":
      return { ...state, currentDoctor: action.payload };
    case "SET_PATIENT":
      return { ...state, currentPatient: action.payload };
    case "ADD_PATIENT":
      return {
        ...state,
        patients: [action.payload, ...state.patients],
        selectedPatientId: action.payload.id,
      };
    case "SELECT_PATIENT":
      return { ...state, selectedPatientId: action.payload };
    case "ADD_PRESCRIPTION":
      return {
        ...state,
        prescriptions: [action.payload, ...state.prescriptions],
      };
    case "UPDATE_PRESCRIPTION":
      return {
        ...state,
        prescriptions: state.prescriptions.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
      };
    case "ADD_ORDER":
      return {
        ...state,
        orders: [action.payload, ...state.orders],
        prescriptions: state.prescriptions.map((p) =>
          p.id === action.payload.prescriptionId
            ? { ...p, status: "ordered", orderId: action.payload.id }
            : p
        ),
      };
    case "UPDATE_ORDER":
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.payload.id ? { ...o, ...action.payload } : o
        ),
      };
    case "ADD_LAB_REPORT":
      return {
        ...state,
        labReports: [action.payload, ...state.labReports],
      };
    case "SHOW_NOTIFICATION":
      return { ...state, notification: action.payload };
    case "HIDE_NOTIFICATION":
      return { ...state, notification: null };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const notify = useCallback((message, type = "success") => {
    dispatch({ type: "SHOW_NOTIFICATION", payload: { message, type } });
    setTimeout(() => dispatch({ type: "HIDE_NOTIFICATION" }), 3500);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, notify }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
