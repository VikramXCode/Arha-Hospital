import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const reqs = [
  { id: "REQ-101", patient: "Sneha Kapoor", reason: "High BP, dizziness", pref: "Morning" },
  { id: "REQ-102", patient: "Arjun Mehta", reason: "Skin rash", pref: "Evening" },
  { id: "REQ-103", patient: "Lakshmi Sharma", reason: "Diabetes follow-up", pref: "Afternoon" },
];

export default function ReceptionRequests() {
  const [items, setItems] = useState(reqs);
  const [time, setTime] = useState<Record<string, string>>({});

  const confirm = (id: string) => {
    if (!time[id]) { toast.error("Set a time slot first"); return; }
    setItems((l) => l.filter((x) => x.id !== id));
    toast.success(`Confirmed ${id} at ${time[id]}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Appointment Requests" subtitle="Review & confirm patient-initiated requests." />
      <SectionCard>
        <ul className="divide-y">
          {items.map((r) => (
            <li key={r.id} className="py-4 flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[220px]">
                <div className="font-medium">{r.patient}</div>
                <div className="text-sm text-muted-foreground">{r.reason}</div>
                <div className="text-xs text-muted-foreground">Preferred: {r.pref} • #{r.id}</div>
              </div>
              <Input type="time" className="w-32" value={time[r.id] ?? ""} onChange={(e) => setTime({ ...time, [r.id]: e.target.value })} />
              <Button onClick={() => confirm(r.id)}>Confirm</Button>
              <Button variant="ghost" className="text-destructive"
                onClick={() => { setItems((l) => l.filter((x) => x.id !== r.id)); toast("Request declined"); }}>Decline</Button>
            </li>
          ))}
          {items.length === 0 && <li className="py-8 text-center text-muted-foreground text-sm">No pending requests.</li>}
        </ul>
      </SectionCard>
    </div>
  );
}
