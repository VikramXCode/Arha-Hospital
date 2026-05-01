import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Phone, Eye, Plus, Check, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Patient {
  id: string;
  initials: string;
  name: string;
  phone: string;
  status: "Pending" | "Waiting" | "In Progress" | "Completed";
  assignedDoctor?: string;
  appointmentTime?: string;
  duration?: "5m" | "10m" | "15m" | "20m";
}

const MOCK_PATIENTS = [
  {
    id: "1",
    initials: "AK",
    name: "Arjun Kapoor",
    phone: "+91 88765 43210",
    status: "Pending" as const,
    assignedDoctor: undefined,
    appointmentTime: undefined,
  },
  {
    id: "2",
    initials: "PS",
    name: "Anil Sharma",
    phone: "+91 88765 12345",
    status: "Waiting" as const,
    assignedDoctor: "Dr. Vikram Singh",
    appointmentTime: "01:00 PM",
  },
  {
    id: "3",
    initials: "RV",
    name: "Rahul Verma",
    phone: "+91 88765 67890",
    status: "In Progress" as const,
    assignedDoctor: "Dr. Ravi Kumar",
    appointmentTime: "02:30 PM",
  },
];

const DOCTORS = [
  "Dr. Vikram Singh",
  "Dr. Ravi Kumar",
  "Dr. Meera Iyer",
  "Dr. Sneha Patel",
  "Dr. Karthik N.",
];

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    Pending: "bg-red-100 text-red-700",
    Waiting: "bg-blue-100 text-blue-700",
    "In Progress": "bg-purple-100 text-purple-700",
    Completed: "bg-green-100 text-green-700",
  };

  return (
    <Badge className={styles[status] || "bg-gray-100 text-gray-700"} variant="outline">
      {status}
    </Badge>
  );
};

const PatientAvatar = ({ initials, color }: { initials: string; color?: string }) => {
  const colors = [
    "bg-blue-200 text-blue-700",
    "bg-purple-200 text-purple-700",
    "bg-pink-200 text-pink-700",
    "bg-cyan-200 text-cyan-700",
  ];
  const selectedColor = color || colors[Math.floor(Math.random() * colors.length)];

  return (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm ${selectedColor}`}>
      {initials}
    </div>
  );
};

export default function ReceptionPatients() {
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedDuration, setSelectedDuration] = useState("10m");
  const [appointmentTime, setAppointmentTime] = useState("10:30 AM");

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery)
  );

  const handleAssignDoctor = () => {
    if (!selectedPatient || !selectedDoctor) {
      toast.error("Please select a doctor");
      return;
    }

    setPatients((prev) =>
      prev.map((p) =>
        p.id === selectedPatient.id
          ? {
              ...p,
              status: "Waiting",
              assignedDoctor: selectedDoctor,
              appointmentTime: appointmentTime,
              duration: selectedDuration as any,
            }
          : p
      )
    );

    setSelectedPatient(null);
    setSelectedDoctor("");
    setAppointmentTime("10:30 AM");
    setSelectedDuration("10m");
    toast.success("Doctor assigned successfully!");
  };

  const handleCreateToken = (patientId: string) => {
    toast.success(`Token created for patient #${patientId}`);
  };

  const handleViewDetails = (patient: Patient) => {
    setSelectedPatient(patient);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients"
        subtitle="Manage and assign doctors to patients"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left - Patient List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search */}
          <SectionCard className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by phone number..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </SectionCard>

          {/* Patient List */}
          <div className="space-y-3">
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => (
                <SectionCard
                  key={patient.id}
                  className="p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                  onClick={() => handleViewDetails(patient)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <PatientAvatar initials={patient.initials} />
                      <div className="flex-1">
                        <div className="font-semibold">{patient.name}</div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <Phone className="w-4 h-4" />
                          {patient.phone}
                        </div>
                        {patient.assignedDoctor && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Clock className="w-4 h-4" />
                            {patient.assignedDoctor} • {patient.appointmentTime}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={patient.status} />
                      <div className="flex gap-2 mt-3">
                        {patient.status !== "Completed" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDetails(patient);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            {patient.status === "Pending" && (
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCreateToken(patient.id);
                                }}
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Token
                              </Button>
                            )}
                            {patient.status === "In Progress" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCreateToken(patient.id);
                                }}
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Complete
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </SectionCard>
              ))
            ) : (
              <SectionCard className="p-8 text-center">
                <div className="text-muted-foreground mb-2">No patient found</div>
                <div className="text-sm text-muted-foreground">
                  The phone number +91 99999 00000 does not match any existing records.
                </div>
                <Button className="mt-4" variant="outline">
                  Create New Patient
                </Button>
              </SectionCard>
            )}
          </div>
        </div>

        {/* Right - Assign Doctor Panel */}
        <div>
          {selectedPatient ? (
            <SectionCard className="p-6 sticky top-6">
              <div className="space-y-4">
                {/* Patient Info */}
                <div className="text-center">
                  <PatientAvatar initials={selectedPatient.initials} />
                  <div className="font-semibold mt-3">{selectedPatient.name}</div>
                  <div className="text-sm text-muted-foreground">{selectedPatient.phone}</div>
                  <StatusBadge status={selectedPatient.status} />
                </div>

                {selectedPatient.status === "Pending" && (
                  <>
                    <div className="border-t pt-4">
                      <h3 className="font-semibold text-sm mb-3">Assign Doctor</h3>
                      <div className="text-xs text-muted-foreground mb-2">Smart Suggestion</div>
                      <div className="bg-blue-50 p-3 rounded-lg mb-3 flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                          DR
                        </div>
                        <div className="text-sm">
                          <div className="font-medium">Dr. Ravi Kumar</div>
                          <div className="text-xs text-muted-foreground">Previous visit: 2 times</div>
                        </div>
                        <Check className="w-4 h-4 text-blue-600 ml-auto" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground mb-2 block">
                          Select Other Doctor
                        </label>
                        <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a specialist..." />
                          </SelectTrigger>
                          <SelectContent>
                            {DOCTORS.map((doctor) => (
                              <SelectItem key={doctor} value={doctor}>
                                {doctor}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground mb-2 block">
                          Duration & Time
                        </label>
                        <div className="flex gap-2 mb-3">
                          {["5m", "10m", "15m", "20m"].map((duration) => (
                            <Button
                              key={duration}
                              size="sm"
                              variant={selectedDuration === duration ? "default" : "outline"}
                              onClick={() => setSelectedDuration(duration)}
                              className="flex-1 text-xs"
                            >
                              {duration}
                            </Button>
                          ))}
                        </div>
                        <Input
                          type="time"
                          value={appointmentTime}
                          onChange={(e) => setAppointmentTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button onClick={handleAssignDoctor} className="w-full">
                      Assign Doctor & Book
                    </Button>
                  </>
                )}

                {selectedPatient.status === "Waiting" && (
                  <div className="border-t pt-4">
                    <div className="text-sm">
                      <div className="text-muted-foreground">Assigned to:</div>
                      <div className="font-semibold">{selectedPatient.assignedDoctor}</div>
                      <div className="text-muted-foreground mt-2">Time:</div>
                      <div className="font-semibold">{selectedPatient.appointmentTime}</div>
                      <div className="text-muted-foreground mt-2">Duration:</div>
                      <div className="font-semibold">{selectedPatient.duration}</div>
                    </div>
                    <Button variant="outline" className="w-full mt-4">
                      Reschedule
                    </Button>
                  </div>
                )}

                <Button
                  variant="ghost"
                  className="w-full text-destructive"
                  onClick={() => setSelectedPatient(null)}
                >
                  Close
                </Button>
              </div>
            </SectionCard>
          ) : (
            <SectionCard className="p-6 text-center sticky top-6">
              <div className="text-muted-foreground mb-2">No patient selected</div>
              <div className="text-sm text-muted-foreground">
                Click on a patient to assign a doctor or manage their appointment.
              </div>
              <Button className="w-full mt-4" variant="outline">
                Create Patient
              </Button>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}
