import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const flow = ["Requested", "Confirmed", "Hold", "Resumed", "Completed"];

const items = [
  { id: "A-2201", doctor: "Dr. Meera Iyer", date: "Today • 10:30 AM", status: "Confirmed", reason: "Fever, headache" },
  { id: "A-2198", doctor: "Dr. Karthik N.", date: "12 Apr • 4:00 PM", status: "Completed", reason: "Cardiology follow-up" },
  { id: "A-2196", doctor: "Dr. Meera Iyer", date: "02 Apr • 11:00 AM", status: "Completed", reason: "General check-up" },
  { id: "A-2210", doctor: "Dr. Sneha P.", date: "Tomorrow • 9:30 AM", status: "Requested", reason: "Skin rash" },
];

export default function PatientAppointments() {
  return (
    <div className="space-y-6">
      <PageHeader title="Appointments" subtitle="Track requested, confirmed and past appointments." />

      <SectionCard title="Status Flow">
        <div className="flex flex-wrap items-center gap-2">
          {flow.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <StatusBadge status={s} />
              {i < flow.length - 1 && <span className="text-muted-foreground">→</span>}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">Receptionist controls confirmation & timing. You will be notified at every stage.</p>
      </SectionCard>

      <SectionCard title="Your Appointments">
        <ul className="divide-y">
          {items.map((a) => (
            <li key={a.id} className="py-4 flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="font-medium">{a.doctor}</div>
                <div className="text-sm text-muted-foreground">{a.date} • {a.reason}</div>
                <div className="text-[11px] text-muted-foreground mt-1">#{a.id}</div>
              </div>
              <StatusBadge status={a.status} />
              <div className="flex gap-2">
                {a.status !== "Completed" && (
                  <Button variant="outline" size="sm" onClick={() => toast("Reschedule requested")}>Reschedule</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => toast(`Viewing ${a.id}`)}>Details</Button>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
