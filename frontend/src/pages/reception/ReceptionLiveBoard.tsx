import { useState, useEffect } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, AlertCircle, Clock, TrendingUp } from "lucide-react";
import { toast } from "sonner";

interface Patient {
  id: string;
  name: string;
  patientId: string;
  ward?: string;
  status: "Discharged" | "Transferred" | "In Progress" | "Waiting";
  time: string;
  doctor?: string;
  details?: string;
  prescription?: string;
  billing?: string;
  amount?: number;
  insuranceAmount?: number;
}

const MOCK_DATA = {
  discharged: [
    {
      id: "1",
      name: "Eleanor Rigby",
      patientId: "P-8821",
      ward: "Ward 4B",
      status: "Discharged" as const,
      time: "14:15",
      details: "All clear",
    },
    {
      id: "2",
      name: "John Doe",
      patientId: "P-8819",
      ward: "ER Bed 2",
      status: "Discharged" as const,
      time: "13:42",
      details: "Prescriptions ready",
    },
    {
      id: "3",
      name: "Maria Garcia",
      patientId: "P-8810",
      ward: "ICU 1",
      status: "Transferred" as const,
      time: "12:30",
      details: "Handover complete",
    },
  ],
  inProgress: [
    {
      id: "4",
      name: "Sarah Jenkins",
      patientId: "P-9200",
      doctor: "Dr. A. Smith",
      ward: "Room 102",
      status: "In Progress" as const,
      time: "Active",
      details: "With patient",
    },
    {
      id: "5",
      name: "Michael Chang",
      patientId: "P-9250",
      doctor: "Dr. Patel",
      ward: "Room 205",
      status: "In Progress" as const,
      time: "Active",
      details: "Consultation ongoing",
    },
  ],
  waiting: [
    {
      id: "6",
      name: "David Wilson",
      patientId: "EST",
      status: "Waiting" as const,
      time: "14:45",
      details: "General Checkup",
    },
    {
      id: "7",
      name: "Emma Thompson",
      patientId: "EST",
      status: "Waiting" as const,
      time: "15:10",
      details: "Follow-up",
    },
    {
      id: "8",
      name: "James Martinez",
      patientId: "EST",
      status: "Waiting" as const,
      time: "15:40",
      details: "Vaccination",
    },
  ],
  billing: {
    name: "Robert Chen",
    consultation: "$450.00 - $300.00 (BlueCross)",
    due: "$150.00",
    status: "Pending Payment",
  },
};

const StatusBadge = ({ status }: { status: string }) => {
  const badges: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    "Discharged": { label: "Discharged", color: "bg-green-100 text-green-700", icon: <Check className="w-3 h-3" /> },
    "Transferred": { label: "Transferred", color: "bg-blue-100 text-blue-700", icon: <TrendingUp className="w-3 h-3" /> },
    "In Progress": { label: "In Progress", color: "bg-purple-100 text-purple-700", icon: <Clock className="w-3 h-3" /> },
    "Waiting": { label: "Waiting", color: "bg-yellow-100 text-yellow-700", icon: <AlertCircle className="w-3 h-3" /> },
  };

  const badge = badges[status] || badges["Waiting"];
  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
      {badge.icon}
      {badge.label}
    </div>
  );
};

export default function ReceptionLiveBoard() {
  const [patients, setPatients] = useState(MOCK_DATA);
  const [selectedBilling, setSelectedBilling] = useState(MOCK_DATA.billing);

  const handleMarkComplete = (id: string) => {
    toast.success(`Patient #${id} marked as completed`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Board"
        subtitle="Real-time status monitor"
      />

      {/* Top Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Patients", value: "24", icon: "👥" },
          { label: "Arrived", value: "8", icon: "✓" },
          { label: "In Progress", value: "6", icon: "⏱" },
          { label: "Completed Today", value: "10", icon: "✅" },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-lg p-4 border">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Discharged & Transferred */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm text-muted-foreground">LAST 3</h3>
          {patients.discharged.map((patient) => (
            <SectionCard key={patient.id} className="p-4 border-l-4 border-l-green-500">
              <div className="text-xs font-medium text-muted-foreground mb-1">{patient.status}</div>
              <div className="font-medium text-sm">{patient.time}</div>
              <div className="text-sm font-semibold mt-2">{patient.name}</div>
              <div className="text-xs text-muted-foreground">
                ID: {patient.patientId} • {patient.ward}
              </div>
              {patient.details && (
                <div className="text-xs text-green-600 mt-2 flex items-center gap-1">
                  <Check className="w-3 h-3" /> {patient.details}
                </div>
              )}
            </SectionCard>
          ))}
        </div>

        {/* Middle Column - In Progress */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm text-muted-foreground">IN PROGRESS</h3>
          {patients.inProgress.map((patient) => (
            <SectionCard key={patient.id} className="p-4 border-l-4 border-l-purple-500">
              <StatusBadge status="In Progress" />
              <div className="text-sm font-semibold mt-3">{patient.name}</div>
              <div className="text-xs text-muted-foreground">
                ⏱ {patient.doctor} • {patient.ward}
              </div>
              <div className="text-xs text-purple-600 mt-2 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {patient.details}
              </div>
            </SectionCard>
          ))}
        </div>

        {/* Right Column - Waiting & Billing */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm text-muted-foreground">WAITING</h3>
          {patients.waiting.map((patient, i) => (
            <SectionCard key={patient.id} className="p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-bold text-orange-600">{patient.time}</div>
                <div className="text-xs text-muted-foreground">{i}</div>
              </div>
              <div className="text-sm font-semibold">{patient.name}</div>
              <div className="text-xs text-muted-foreground">{patient.details}</div>
              <div className="text-xs text-orange-600 mt-2">PATIENTS BEFORE</div>
            </SectionCard>
          ))}

          {/* Billing Card */}
          <SectionCard className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200">
            <div className="text-xs font-semibold text-muted-foreground mb-2">READY FOR BILLING</div>
            <div className="text-sm font-semibold">{selectedBilling.name}</div>
            <div className="text-xs text-muted-foreground mt-1">{selectedBilling.consultation}</div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Patient Due:</div>
                <div className="text-lg font-bold text-purple-600">{selectedBilling.due}</div>
              </div>
              <Badge className="bg-purple-600">{selectedBilling.status}</Badge>
            </div>
            <Button className="w-full mt-3 bg-purple-600 hover:bg-purple-700">
              Mark as Paid
            </Button>
          </SectionCard>
        </div>
      </div>

      {/* Footer - Last updated */}
      <div className="text-right text-xs text-muted-foreground">
        Last updated: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
}
