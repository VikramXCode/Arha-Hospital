import { PageHeader, SectionCard, StatCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { tests } from "@/data/mock";
import { FlaskConical, ClipboardCheck, Clock, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MedicalDashboard() {
  const nav = useNavigate();
  return (
    <div className="space-y-6">
      <PageHeader title="Medical Team" subtitle="Lab and diagnostics workflow." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Tests in queue" value={tests.filter((t) => t.status !== "Completed").length} tone="primary" icon={<FlaskConical className="w-5 h-5" />} />
        <StatCard label="Processing" value={tests.filter((t) => t.status === "Processing").length} tone="info" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Completed" value={tests.filter((t) => t.status === "Completed").length} tone="success" icon={<ClipboardCheck className="w-5 h-5" />} />
        <StatCard label="Delayed" value="1" tone="destructive" icon={<AlertTriangle className="w-5 h-5" />} />
      </div>
      <SectionCard title="Recent assignments"
        action={<Button size="sm" variant="ghost" onClick={() => nav("/medical/queue")}>Open queue</Button>}>
        <ul className="divide-y">
          {tests.map((t) => (
            <li key={t.id} className="py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{t.type} <span className="text-xs text-muted-foreground">#{t.id}</span></div>
                <div className="text-xs text-muted-foreground">{t.patient} • {t.assigned}</div>
              </div>
              <StatusBadge status={t.status} />
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
