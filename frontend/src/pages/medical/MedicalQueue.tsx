import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { tests as initial } from "@/data/mock";
import { toast } from "sonner";

export default function MedicalQueue() {
  const [list, setList] = useState(initial);
  const update = (id: string, status: string) => {
    setList((l) => l.map((t) => t.id === id ? { ...t, status } : t));
    toast.success(`${id} → ${status}`);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Test Queue" subtitle="Process and complete assigned tests." />
      <SectionCard>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="text-left font-medium px-5 py-3">Test</th>
                <th className="text-left font-medium py-3">Patient</th>
                <th className="text-left font-medium py-3">Lab</th>
                <th className="text-left font-medium py-3">Status</th>
                <th className="text-right font-medium px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="px-5 py-3"><div className="font-medium">{t.type}</div><div className="text-xs text-muted-foreground">#{t.id}</div></td>
                  <td className="py-3">{t.patient}</td>
                  <td className="py-3">{t.assigned}</td>
                  <td className="py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-5 py-3 text-right space-x-2">
                    {t.status === "Pending" && <Button size="sm" onClick={() => update(t.id, "Processing")}>Start</Button>}
                    {t.status === "Processing" && <Button size="sm" onClick={() => update(t.id, "Completed")}>Complete</Button>}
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
