import { Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";

const HOMES: Record<string, string> = {
  patient: "/patient",
  doctor: "/doctor",
  receptionist: "/reception",
  nurse: "/nurse",
  medical: "/medical",
  admin: "/admin",
};

const Index = () => {
  const { role } = useApp();
  return <Navigate to={HOMES[role]} replace />;
};

export default Index;
