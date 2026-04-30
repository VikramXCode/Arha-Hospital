export type Role = "patient" | "doctor" | "receptionist" | "nurse" | "medical" | "admin";

export const ROLES: { id: Role; label: string; person: string; initials: string }[] = [
  { id: "patient", label: "Patient", person: "Aarav Sharma", initials: "AS" },
  { id: "doctor", label: "Doctor", person: "Dr. Meera Iyer", initials: "MI" },
  { id: "receptionist", label: "Receptionist", person: "Priya Nair", initials: "PN" },
  { id: "nurse", label: "Nurse", person: "Kavya Reddy", initials: "KR" },
  { id: "medical", label: "Medical Team", person: "Rohan Patel", initials: "RP" },
  { id: "admin", label: "Admin", person: "Anita Verma", initials: "AV" },
];

// Shared mock data used across roles
export type AppointmentStatus = "Requested" | "Confirmed" | "Hold" | "Resumed" | "Completed" | "Arrived";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "M" | "F";
  phone: string;
  symptoms: string[];
  doctor: string;
  time: string;
  status: AppointmentStatus;
  lastVisit?: string;
}

export const patients: Patient[] = [
  { id: "P-1042", name: "Aarav Sharma", age: 34, gender: "M", phone: "+91 98XXX 11023", symptoms: ["Fever", "Headache"], doctor: "Dr. Meera Iyer", time: "10:30 AM", status: "Confirmed", lastVisit: "12 Mar 2026" },
  { id: "P-1043", name: "Diya Mehta", age: 28, gender: "F", phone: "+91 98XXX 11099", symptoms: ["Cough", "Sore throat"], doctor: "Dr. Meera Iyer", time: "10:50 AM", status: "Hold" },
  { id: "P-1044", name: "Vikram Rao", age: 52, gender: "M", phone: "+91 98XXX 22018", symptoms: ["Chest pain"], doctor: "Dr. Meera Iyer", time: "11:10 AM", status: "Arrived", lastVisit: "02 Feb 2026" },
  { id: "P-1045", name: "Sneha Kapoor", age: 41, gender: "F", phone: "+91 98XXX 33049", symptoms: ["High BP", "Dizziness"], doctor: "Dr. Meera Iyer", time: "11:30 AM", status: "Requested" },
  { id: "P-1046", name: "Rahul Sinha", age: 19, gender: "M", phone: "+91 98XXX 44021", symptoms: ["Sprain"], doctor: "Dr. Karthik N.", time: "12:00 PM", status: "Confirmed" },
  { id: "P-1047", name: "Maya Joshi", age: 63, gender: "F", phone: "+91 98XXX 55092", symptoms: ["Diabetes follow-up"], doctor: "Dr. Karthik N.", time: "12:20 PM", status: "Completed", lastVisit: "18 Apr 2026" },
];

export const tests = [
  { id: "T-220", patient: "Diya Mehta", patientId: "P-1043", type: "Blood Sugar", status: "Processing", assigned: "Lab A", requested: "10:55 AM" },
  { id: "T-221", patient: "Vikram Rao", patientId: "P-1044", type: "ECG", status: "Completed", assigned: "Cardiology", requested: "11:00 AM" },
  { id: "T-222", patient: "Sneha Kapoor", patientId: "P-1045", type: "BP Monitor 24h", status: "Pending", assigned: "Lab B", requested: "11:35 AM" },
  { id: "T-223", patient: "Aarav Sharma", patientId: "P-1042", type: "X-ray Chest", status: "Processing", assigned: "Radiology", requested: "10:42 AM" },
];

export const reports = [
  { id: "R-301", date: "24 Apr 2026", type: "BP", doctor: "Dr. Meera Iyer", status: "Verified" as const },
  { id: "R-302", date: "10 Apr 2026", type: "Sugar", doctor: "Dr. Karthik N.", status: "Elevated" as const },
  { id: "R-303", date: "02 Apr 2026", type: "X-ray", doctor: "Dr. Meera Iyer", status: "Verified" as const },
  { id: "R-304", date: "20 Mar 2026", type: "BP", doctor: "Dr. Meera Iyer", status: "Verified" as const },
];

export const prescriptions = [
  { name: "Paracetamol", type: "Tablet", dosage: "500 mg", instructions: "After food, twice a day for 3 days" },
  { name: "Azithromycin", type: "Tablet", dosage: "250 mg", instructions: "Once a day for 5 days" },
  { name: "Cetirizine", type: "Tablet", dosage: "10 mg", instructions: "At bedtime if itching persists" },
  { name: "Cough syrup", type: "Syrup", dosage: "10 ml", instructions: "Three times a day after meals" },
];

export const staff = [
  { id: "S-01", name: "Dr. Meera Iyer", role: "Doctor", dept: "General Medicine", status: "Active" },
  { id: "S-02", name: "Dr. Karthik N.", role: "Doctor", dept: "Cardiology", status: "Active" },
  { id: "S-03", name: "Priya Nair", role: "Receptionist", dept: "Front Desk", status: "Active" },
  { id: "S-04", name: "Kavya Reddy", role: "Nurse", dept: "OPD", status: "Active" },
  { id: "S-05", name: "Rohan Patel", role: "Medical Team", dept: "Lab", status: "Active" },
  { id: "S-06", name: "Anita Verma", role: "Admin", dept: "Operations", status: "Active" },
];

export const testCatalog = [
  { code: "BLD-001", name: "Complete Blood Count", fee: 450, team: "Lab A" },
  { code: "BLD-002", name: "Blood Sugar (Fasting)", fee: 200, team: "Lab A" },
  { code: "RAD-001", name: "X-ray Chest", fee: 800, team: "Radiology" },
  { code: "CAR-001", name: "ECG", fee: 600, team: "Cardiology" },
  { code: "BP-001", name: "BP Monitor 24h", fee: 1500, team: "Lab B" },
];

export const fees = [
  { code: "CON-GEN", label: "General Consultation", amount: 500 },
  { code: "CON-SPL", label: "Specialist Consultation", amount: 900 },
  { code: "CON-FUP", label: "Follow-up", amount: 250 },
];

export const initialNotifications = [
  { id: 1, title: "Appointment confirmed", body: "Your 10:30 AM with Dr. Meera Iyer is confirmed.", time: "5m", read: false, category: "Appointment" },
  { id: 2, title: "Test ready", body: "X-ray report is ready to view.", time: "1h", read: false, category: "Reports" },
  { id: 3, title: "Prescription updated", body: "New medicine added by Dr. Iyer.", time: "Yesterday", read: true, category: "Prescription" },
  { id: 4, title: "Billing pending", body: "Patient P-1047 ready for billing.", time: "2h", read: false, category: "Billing" },
];
