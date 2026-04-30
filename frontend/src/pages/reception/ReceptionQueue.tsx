import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { patients as initial, AppointmentStatus } from "@/data/mock";
import { toast } from "sonner";

export default function ReceptionQueue() {
  const [list, setList] = useState(initial);
  const update = (id: string, status: AppointmentStatus) => {
    setList((l) => l.map((p) => p.id === id ? { ...p, status } : p));
    toast.success(`#${id} → ${status}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Live Queue" subtitle="Confirm, hold, resume or complete patients." />
      <SectionCard>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="text-left font-medium px-5 py-3">Patient</th>
                <th className="text-left font-medium py-3">Doctor</th>
                <th className="text-left font-medium py-3">Time</th>
                <th className="text-left font-medium py-3">Status</th>
                <th className="text-right font-medium px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-5 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">#{p.id} • {p.age}/{p.gender}</div>
                  </td>
                  <td className="py-3">{p.doctor}</td>
                  <td className="py-3">{p.time}</td>
                  <td className="py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex flex-wrap gap-1.5 justify-end">
                      {p.status === "Requested" && <Button size="sm" onClick={() => update(p.id, "Confirmed")}>Confirm</Button>}
                      {p.status === "Confirmed" && <Button size="sm" variant="outline" onClick={() => update(p.id, "Arrived")}>Arrived</Button>}
                      {(p.status === "Arrived" || p.status === "Hold") && <Button size="sm" variant="outline" onClick={() => update(p.id, "Resumed")}>Resume</Button>}
                      {p.status !== "Completed" && <Button size="sm" variant="ghost" onClick={() => update(p.id, "Completed")}>Complete</Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
