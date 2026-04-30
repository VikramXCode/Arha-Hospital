import { PageHeader, SectionCard, StatCard, StatusBadge } from "@/components/ui-kit";
import { Users2, Stethoscope, FlaskConical, Receipt, CheckCircle2, BadgeCheck, AlertTriangle, Clock } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const flow = [
  { stage: "Registered", count: 42, tone: "info" as const },
  { stage: "Consulting", count: 18, tone: "primary" as const },
  { stage: "Testing", count: 9, tone: "warning" as const },
  { stage: "Completed", count: 27, tone: "success" as const },
];

const activities = [
  { name: "Aarav Sharma", action: "Consultation completed", time: "2m ago" },
  { name: "Diya Mehta", action: "Test (Blood Sugar) processing", time: "8m ago" },
  { name: "Vikram Rao", action: "ECG completed", time: "15m ago" },
  { name: "Sneha Kapoor", action: "Appointment confirmed", time: "23m ago" },
];

const hourly = Array.from({ length: 9 }).map((_, i) => ({ h: `${9 + i}:00`, p: 4 + Math.round(Math.random() * 8) }));

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="Hospital Overview" subtitle="Live metrics across the hospital today." />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Patients today" value="96" tone="primary" icon={<Users2 className="w-5 h-5" />} />
        <StatCard label="Active consults" value="18" tone="info" icon={<Stethoscope className="w-5 h-5" />} />
        <StatCard label="Tests processing" value="9" tone="warning" icon={<FlaskConical className="w-5 h-5" />} />
        <StatCard label="Ready for billing" value="6" tone="info" icon={<Receipt className="w-5 h-5" />} />
        <StatCard label="Completed today" value="27" tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Active staff" value="14" tone="primary" icon={<BadgeCheck className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Patient flow" className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {flow.map((s) => (
              <div key={s.stage} className="rounded-xl border p-4">
                <div className="text-xs text-muted-foreground">{s.stage}</div>
                <div className="font-display font-bold text-2xl mt-1">{s.count}</div>
                <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full gradient-primary" style={{ width: `${Math.min(100, s.count * 2.5)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="h-56 mt-5">
            <ResponsiveContainer>
              <BarChart data={hourly}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="h" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="p" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Action required">
          <ul className="space-y-3">
            <li className="p-3 rounded-lg bg-warning-soft text-warning flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 mt-0.5" />
              <div className="text-sm">
                <div className="font-medium text-foreground">3 patients waiting &gt; 30 min</div>
                <div className="text-xs text-muted-foreground">Reception desk #2</div>
              </div>
            </li>
            <li className="p-3 rounded-lg bg-destructive/10 text-destructive flex items-start gap-3">
              <Clock className="w-4 h-4 mt-0.5" />
              <div className="text-sm">
                <div className="font-medium text-foreground">Test #T-220 delayed</div>
                <div className="text-xs text-muted-foreground">Lab A — 25 min over SLA</div>
              </div>
            </li>
            <li className="p-3 rounded-lg bg-info-soft text-info flex items-start gap-3">
              <Receipt className="w-4 h-4 mt-0.5" />
              <div className="text-sm">
                <div className="font-medium text-foreground">6 bills pending</div>
                <div className="text-xs text-muted-foreground">Awaiting reception</div>
              </div>
            </li>
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Recent activity">
        <ul className="divide-y">
          {activities.map((a, i) => (
            <li key={i} className="py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-secondary text-secondary-foreground grid place-items-center text-xs font-semibold">
                {a.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{a.action}</div>
              </div>
              <span className="text-xs text-muted-foreground">{a.time}</span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
