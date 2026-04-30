import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import { AppLayout } from "@/components/layout/AppLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

import PatientToday from "./pages/patient/PatientToday";
import PatientAppointments from "./pages/patient/PatientAppointments";
import PatientBookAppointment from "./pages/patient/PatientBookAppointment";
import PatientPrescriptions from "./pages/patient/PatientPrescriptions";
import PatientReports from "./pages/patient/PatientReports";
import PatientAccounts from "./pages/patient/PatientAccounts";
import PatientProfile from "./pages/patient/PatientProfile";

import DoctorToday from "./pages/doctor/DoctorToday";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import DoctorConsultation from "./pages/doctor/DoctorConsultation";
import DoctorInsights from "./pages/doctor/DoctorInsights";

import ReceptionDashboard from "./pages/reception/ReceptionDashboard";
import ReceptionPatients from "./pages/reception/ReceptionPatients";
import ReceptionQueue from "./pages/reception/ReceptionQueue";
import ReceptionRequests from "./pages/reception/ReceptionRequests";
import ReceptionBilling from "./pages/reception/ReceptionBilling";

import NurseDashboard from "./pages/nurse/NurseDashboard";
import NurseVitals from "./pages/nurse/NurseVitals";
import NurseHolds from "./pages/nurse/NurseHolds";

import MedicalDashboard from "./pages/medical/MedicalDashboard";
import MedicalQueue from "./pages/medical/MedicalQueue";
import MedicalResults from "./pages/medical/MedicalResults";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminStaff from "./pages/admin/AdminStaff";
import AdminTests from "./pages/admin/AdminTests";
import AdminFees from "./pages/admin/AdminFees";
import AdminHospital from "./pages/admin/AdminHospital";
import AdminSecurity from "./pages/admin/AdminSecurity";

import SettingsPage from "./pages/SettingsPage";
import StaffProfile from "./pages/StaffProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner position="top-right" />
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route element={<AppLayout />}>
              {/* Patient */}
              <Route path="/patient" element={<PatientToday />} />
              <Route path="/patient/book" element={<PatientBookAppointment />} />
              <Route path="/patient/appointments" element={<PatientAppointments />} />
              <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
              <Route path="/patient/reports" element={<PatientReports />} />
              <Route path="/patient/accounts" element={<PatientAccounts />} />
              <Route path="/patient/profile" element={<PatientProfile />} />
              <Route path="/patient/settings" element={<SettingsPage role="Patient" />} />

              {/* Doctor */}
              <Route path="/doctor" element={<DoctorToday />} />
              <Route path="/doctor/patients" element={<DoctorPatients />} />
              <Route path="/doctor/consultation" element={<DoctorConsultation />} />
              <Route path="/doctor/insights" element={<DoctorInsights />} />
              <Route path="/doctor/profile" element={<StaffProfile role="Doctor" />} />
              <Route path="/doctor/settings" element={<SettingsPage role="Doctor" />} />

              {/* Reception */}
              <Route path="/reception" element={<ReceptionDashboard />} />
              <Route path="/reception/patients" element={<ReceptionPatients />} />
              <Route path="/reception/queue" element={<ReceptionQueue />} />
              <Route path="/reception/requests" element={<ReceptionRequests />} />
              <Route path="/reception/billing" element={<ReceptionBilling />} />
              <Route path="/reception/profile" element={<StaffProfile role="Receptionist" />} />
              <Route path="/reception/settings" element={<SettingsPage role="Receptionist" />} />

              {/* Nurse */}
              <Route path="/nurse" element={<NurseDashboard />} />
              <Route path="/nurse/vitals" element={<NurseVitals />} />
              <Route path="/nurse/holds" element={<NurseHolds />} />
              <Route path="/nurse/profile" element={<StaffProfile role="Nurse" />} />
              <Route path="/nurse/settings" element={<SettingsPage role="Nurse" />} />

              {/* Medical Team */}
              <Route path="/medical" element={<MedicalDashboard />} />
              <Route path="/medical/queue" element={<MedicalQueue />} />
              <Route path="/medical/results" element={<MedicalResults />} />
              <Route path="/medical/profile" element={<StaffProfile role="Medical Team" />} />
              <Route path="/medical/settings" element={<SettingsPage role="Medical Team" />} />

              {/* Admin */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/staff" element={<AdminStaff />} />
              <Route path="/admin/tests" element={<AdminTests />} />
              <Route path="/admin/fees" element={<AdminFees />} />
              <Route path="/admin/hospital" element={<AdminHospital />} />
              <Route path="/admin/security" element={<AdminSecurity />} />
              <Route path="/admin/settings" element={<SettingsPage role="Admin" />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
