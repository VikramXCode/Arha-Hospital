import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Input } from "@/components/ui/input";
import { Search, CheckCircle2, CheckSquare, Eye, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

// Initial Mock data
const initialPatients = [
  { id: "A-1029", name: "John Doe", age: 45, gender: "M", phone: "+91 98765 43210", time: "10:30 AM", doctor: "Dr. Meera Iyer", status: "Requested" },
  { id: "A-1030", name: "Sarah Smith", age: 32, gender: "F", phone: "+91 87654 32109", time: "11:00 AM", doctor: "Dr. Karthik N.", status: "Confirmed" },
  { id: "A-1031", name: "Ravi Kumar", age: 50, gender: "M", phone: "+91 76543 21098", time: "09:00 AM", doctor: "Dr. Sneha P.", status: "Completed" },
  { id: "A-1032", name: "Anita Desai", age: 28, gender: "F", phone: "+91 65432 10987", time: "12:15 PM", doctor: "Dr. Meera Iyer", status: "Upcoming" },
  { id: "A-1033", name: "Vikram Singh", age: 60, gender: "M", phone: "+91 54321 09876", time: "10:00 AM", doctor: "Dr. Karthik N.", status: "Arrived" },
];

export default function ReceptionPatients() {
  const [patients, setPatients] = useState(initialPatients);
  const [activeTab, setActiveTab] = useState("All Patients");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const tabs = ["All Patients", "Today (Arrived)", "Upcoming", "Completed"];

  // Filter logic
  const filteredPatients = patients.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase());
      
    if (!matchesSearch) return false;
    
    if (activeTab === "Today (Arrived)") return p.status === "Arrived";
    if (activeTab === "Upcoming") return p.status === "Upcoming" || p.status === "Confirmed" || p.status === "Requested";
    if (activeTab === "Completed") return p.status === "Completed";
    
    return true;
  });

  const updateStatus = (id: string, newStatus: string) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  const handleConfirm = (id: string) => {
    updateStatus(id, "Confirmed");
    toast.success("Appointment confirmed!");
  };

  const handleArrived = (id: string) => {
    updateStatus(id, "Arrived");
    toast.success("Patient marked as arrived.");
  };

  const handleGenerateBill = () => {
    if (selectedPatient) {
      updateStatus(selectedPatient.id, "Completed");
      toast.success("Bill generated successfully. Patient visit completed.");
      setSelectedPatient(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Patients Management" 
        subtitle="Manage hospital patient records and appointments." 
      />

      <SectionCard>
        {/* Search Bar */}
        <div className="mb-6 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by patient name, phone, or ID..." 
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Patient List (Table) */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
              <tr>
                <th className="px-4 py-3 font-medium rounded-tl-lg">Patient Name</th>
                <th className="px-4 py-3 font-medium">Age / Gender</th>
                <th className="px-4 py-3 font-medium">Phone Number</th>
                <th className="px-4 py-3 font-medium">Patient ID</th>
                <th className="px-4 py-3 font-medium">Appointment Time</th>
                <th className="px-4 py-3 font-medium">Assigned Doctor</th>
                <th className="px-4 py-3 font-medium">Current Status</th>
                <th className="px-4 py-3 font-medium text-right rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.age} Yrs / {p.gender}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.phone}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{p.id}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.time}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.doctor}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {p.status === "Requested" && (
                          <Button size="sm" variant="outline" className="text-info border-info/50 hover:bg-info-soft" onClick={() => handleConfirm(p.id)}>
                            <CheckSquare className="w-4 h-4 mr-1" /> Confirm
                          </Button>
                        )}
                        {p.status === "Confirmed" && (
                          <Button size="sm" variant="outline" className="text-success border-success/50 hover:bg-success-soft" onClick={() => handleArrived(p.id)}>
                            <CheckCircle2 className="w-4 h-4 mr-1" /> Arrived
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setSelectedPatient(p)}>
                          <Eye className="w-4 h-4 mr-1" /> Details
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                    No patients found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Patient Details Sheet */}
      <Sheet open={!!selectedPatient} onOpenChange={(open) => !open && setSelectedPatient(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedPatient && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle className="text-2xl">{selectedPatient.name}</SheetTitle>
                <SheetDescription>Patient ID: {selectedPatient.id}</SheetDescription>
              </SheetHeader>

              <div className="space-y-6">
                {/* Basic Info */}
                <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                  <h3 className="font-medium text-sm text-foreground">Basic Information</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-muted-foreground">Age / Gender:</div>
                    <div className="font-medium text-right">{selectedPatient.age} Yrs / {selectedPatient.gender}</div>
                    <div className="text-muted-foreground">Phone:</div>
                    <div className="font-medium text-right">{selectedPatient.phone}</div>
                    <div className="text-muted-foreground">Appointment:</div>
                    <div className="font-medium text-right">{selectedPatient.time}</div>
                    <div className="text-muted-foreground">Doctor:</div>
                    <div className="font-medium text-right">{selectedPatient.doctor}</div>
                    <div className="text-muted-foreground">Status:</div>
                    <div className="text-right"><StatusBadge status={selectedPatient.status} /></div>
                  </div>
                </div>

                {/* Medical Details */}
                <div className="space-y-4">
                  <div className="border rounded-xl p-4">
                    <h3 className="font-medium text-sm mb-2">Assigned Tests & Scans</h3>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>• Complete Blood Count (CBC)</li>
                      <li>• X-Ray Chest PA View</li>
                    </ul>
                  </div>

                  <div className="border rounded-xl p-4">
                    <h3 className="font-medium text-sm mb-2">Prescriptions</h3>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>• Paracetamol 500mg (1-0-1)</li>
                      <li>• Amoxicillin 250mg (1-1-1)</li>
                    </ul>
                  </div>
                </div>

                {/* Billing Section */}
                <div className="bg-primary-soft/50 rounded-xl p-4 border border-primary/20">
                  <h3 className="font-medium text-primary mb-3 flex items-center"><Receipt className="w-4 h-4 mr-2" /> Billing Summary</h3>
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Consultation Fee</span>
                      <span className="font-medium text-foreground">₹ 800</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Tests / Scans</span>
                      <span className="font-medium text-foreground">₹ 1,200</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Medicine Charges</span>
                      <span className="font-medium text-foreground">₹ 450</span>
                    </div>
                    <div className="pt-2 border-t flex justify-between font-bold text-lg mt-2">
                      <span>Total Amount</span>
                      <span className="text-primary">₹ 2,450</span>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full" 
                    onClick={handleGenerateBill}
                    disabled={selectedPatient.status === "Completed"}
                  >
                    {selectedPatient.status === "Completed" ? "Bill Generated" : "Generate Bill & Complete"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
