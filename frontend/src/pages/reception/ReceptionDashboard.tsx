import { useState } from "react";
import { PageHeader, SectionCard, StatCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { patients } from "@/data/mock";
import { Users2, BellRing, Receipt, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ReceptionDashboard() {
  const nav = useNavigate();
  return (
    <div className="space-y-6">
      <PageHeader title="Reception Dashboard" subtitle="Live overview of front-desk activity." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="In queue" value={patients.filter((p) => ["Confirmed", "Arrived"].includes(p.status)).length} tone="primary" icon={<Users2 className="w-5 h-5" />} />
        <StatCard label="Pending requests" value={patients.filter((p) => p.status === "Requested").length} tone="warning" icon={<BellRing className="w-5 h-5" />} />
        <StatCard label="Awaiting billing" value={patients.filter((p) => p.status === "Completed").length} tone="info" icon={<Receipt className="w-5 h-5" />} />
        <StatCard label="Completed today" value="12" tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Today's Queue" className="lg:col-span-2"
          action={<Button variant="ghost" size="sm" onClick={() => nav("/reception/queue")}>Open Queue</Button>}>
          <ul className="divide-y">
            {patients.slice(0, 5).map((p) => (
              <li key={p.id} className="py-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full gradient-primary text-primary-foreground grid place-items-center text-xs font-semibold">
                  {p.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.time} • {p.doctor}</div>
                </div>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Quick actions">
          <div className="grid grid-cols-1 gap-2">
            <Button onClick={() => nav("/reception/requests")}>Review requests</Button>
            <Button variant="outline" onClick={() => nav("/reception/billing")}>Process billing</Button>
            <Button variant="outline" onClick={() => nav("/reception/queue")}>Manage queue</Button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
