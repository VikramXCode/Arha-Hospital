import { PageHeader, SectionCard, StatCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { patients } from "@/data/mock";
import { Stethoscope, Clock, Users2, ChevronRight, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DoctorToday() {
  const { person } = useApp();
  const nav = useNavigate();
  const greet = (() => { const h = new Date().getHours(); return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening"; })();
  const now = patients.find((p) => p.status === "Confirmed") ?? patients[0];
  const next = patients.filter((p) => p.id !== now.id).slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader title={`${greet}, ${person}`} subtitle={`You have ${patients.length} appointments today.`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's appointments" value={patients.length} tone="primary" icon={<Users2 className="w-5 h-5" />} />
        <StatCard label="Consultations done" value="4" tone="success" icon={<Stethoscope className="w-5 h-5" />} />
        <StatCard label="On hold" value={patients.filter((p) => p.status === "Hold").length} tone="warning" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Average time" value="9 min" tone="info" icon={<Clock className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Now Consulting" className="lg:col-span-2">
          <div className="rounded-xl gradient-soft p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-14 h-14 rounded-full gradient-primary text-primary-foreground grid place-items-center font-display font-bold">
                {now.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
              </div>
              <div className="flex-1 min-w-[200px]">
                <div className="font-display font-semibold text-lg">{now.name}</div>
                <div className="text-sm text-muted-foreground">{now.age} yrs • {now.gender === "M" ? "Male" : "Female"} • #{now.id}</div>
                <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{now.time}</span>
                  <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{now.phone}</span>
                </div>
              </div>
              <StatusBadge status={now.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {now.symptoms.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full text-xs bg-card border">{s}</span>
              ))}
            </div>
            {now.lastVisit && <div className="text-xs text-muted-foreground mt-3">Previous visit: {now.lastVisit}</div>}
            <div className="mt-5 flex gap-2">
              <Button onClick={() => nav("/doctor/consultation")}>Start Consultation</Button>
              <Button variant="outline" onClick={() => nav("/doctor/patients")}>View Full History</Button>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Up Next" action={<Button variant="ghost" size="sm" onClick={() => nav("/doctor/patients")}>Schedule</Button>}>
          <ul className="space-y-3">
            {next.map((p) => (
              <li key={p.id}>
                <button onClick={() => nav("/doctor/consultation")} className="w-full text-left p-3 rounded-lg hover:bg-muted flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground grid place-items-center text-xs font-semibold">
                    {p.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.time} • {p.symptoms[0]}</div>
                  </div>
                  <StatusBadge status={p.status} />
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
