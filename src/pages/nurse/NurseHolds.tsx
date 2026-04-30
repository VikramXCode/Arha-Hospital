import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { tests as initial } from "@/data/mock";
import { toast } from "sonner";

export default function NurseHolds() {
  const [list, setList] = useState(initial);
  const update = (id: string, status: string) => {
    setList((l) => l.map((t) => t.id === id ? { ...t, status } : t));
    toast.success(`${id} → ${status}`);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Holds & Tests" subtitle="Patients placed on HOLD for tests; mark ARRIVED when test is done." />
      <SectionCard>
        <ul className="divide-y">
          {list.map((t) => (
            <li key={t.id} className="py-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[220px]">
                <div className="font-medium">{t.patient} <span className="text-xs text-muted-foreground">#{t.patientId}</span></div>
                <div className="text-sm text-muted-foreground">{t.type} • {t.assigned} • {t.requested}</div>
              </div>
              <StatusBadge status={t.status} />
              <div className="flex gap-2">
                {t.status === "Pending" && <Button size="sm" onClick={() => update(t.id, "Processing")}>Send to Lab</Button>}
                {t.status === "Processing" && <Button size="sm" onClick={() => update(t.id, "Completed")}>Mark Arrived</Button>}
                {t.status === "Completed" && <Button size="sm" variant="ghost" onClick={() => toast(`Notified Dr. for ${t.patient}`)}>Notify Doctor</Button>}
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
