import { PageHeader, SectionCard, StatCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { patients, tests } from "@/data/mock";
import { HeartPulse, ListChecks, AlertTriangle, Stethoscope } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function NurseDashboard() {
  const nav = useNavigate();
  return (
    <div className="space-y-6">
      <PageHeader title="Nurse Dashboard" subtitle="Vitals, holds and patient prep." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Vitals to record" value={patients.filter((p) => p.status === "Confirmed").length} tone="primary" icon={<HeartPulse className="w-5 h-5" />} />
        <StatCard label="On hold" value={patients.filter((p) => p.status === "Hold").length} tone="warning" icon={<ListChecks className="w-5 h-5" />} />
        <StatCard label="Tests pending" value={tests.filter((t) => t.status !== "Completed").length} tone="info" icon={<Stethoscope className="w-5 h-5" />} />
        <StatCard label="Alerts" value="1" tone="destructive" icon={<AlertTriangle className="w-5 h-5" />} />
      </div>

      <SectionCard title="Patients to prep"
        action={<Button size="sm" variant="ghost" onClick={() => nav("/nurse/vitals")}>Record vitals</Button>}>
        <ul className="divide-y">
          {patients.filter((p) => ["Confirmed", "Arrived"].includes(p.status)).map((p) => (
            <li key={p.id} className="py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.time} • {p.doctor}</div>
              </div>
              <StatusBadge status={p.status} />
              <Button size="sm" variant="outline" onClick={() => nav("/nurse/vitals")}>Vitals</Button>
              <Button size="sm" variant="ghost" onClick={() => nav("/nurse/holds")}>Hold for tests</Button>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
