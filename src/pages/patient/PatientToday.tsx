import { useState } from "react";
import { PageHeader, SectionCard, StatCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { prescriptions } from "@/data/mock";
import { CalendarDays, MapPin, Pill, Smile, Meh, Frown, Users2, Clock } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const SYMPTOMS = ["Fever", "Cough", "Headache", "Sore throat", "Body ache", "Nausea", "Fatigue"];
const TIMES = ["Morning", "Afternoon", "Evening"];

export default function PatientToday() {
  const { person } = useApp();
  const nav = useNavigate();
  const [mood, setMood] = useState<"better" | "same" | "worse" | null>(null);
  const [problem, setProblem] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [time, setTime] = useState<string | null>(null);

  const greet = (() => {
    const h = new Date().getHours();
    return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
  })();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greet}, ${person.split(" ")[0]} 👋`}
        subtitle="Here is your health snapshot for today."
      />

      {/* Top status row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Your queue position" value="#3" hint="Your turn is coming soon" tone="primary" icon={<Users2 className="w-5 h-5" />} />
        <StatCard label="Estimated wait" value="~12 min" hint="Doctor running on time" tone="info" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Patients ahead" value="2" hint="Live queue" tone="warning" icon={<Users2 className="w-5 h-5" />} />
        <StatCard label="Today's medicines" value="3" hint="2 pending today" tone="success" icon={<Pill className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointment */}
        <SectionCard title="Today's Appointment" className="lg:col-span-2">
          <div className="rounded-xl gradient-soft p-5 flex flex-wrap items-center gap-5">
            <div className="w-14 h-14 rounded-full gradient-primary grid place-items-center text-primary-foreground font-display font-bold">MI</div>
            <div className="flex-1 min-w-[200px]">
              <div className="font-semibold">Dr. Meera Iyer</div>
              <div className="text-sm text-muted-foreground">General Medicine • Room 204</div>
              <div className="mt-2 inline-flex items-center gap-2 text-sm">
                <CalendarDays className="w-4 h-4 text-primary" />
                Today, 10:30 AM
                <StatusBadge status="Confirmed" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast("Reschedule request sent")}>Reschedule</Button>
              <Button onClick={() => toast.success("Opening directions to Arha Hospital")}><MapPin className="w-4 h-4 mr-1" />Directions</Button>
            </div>
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Instruction:</span> Please come fasting (no food/drink 8 hrs prior). Carry previous reports.
          </div>
        </SectionCard>

        {/* Mood */}
        <SectionCard title="How are you feeling?" >
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "better", label: "Better", icon: Smile, tone: "text-success" },
              { id: "same", label: "Same", icon: Meh, tone: "text-warning" },
              { id: "worse", label: "Worse", icon: Frown, tone: "text-destructive" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMood(m.id as any)}
                className={cn("flex flex-col items-center gap-1 p-3 rounded-lg border transition-all",
                  mood === m.id ? "border-primary bg-primary-soft" : "hover:bg-muted")}>
                <m.icon className={cn("w-6 h-6", m.tone)} />
                <span className="text-xs font-medium">{m.label}</span>
              </button>
            ))}
          </div>
          {mood && (
            <div className="mt-4 p-3 rounded-lg bg-muted/60">
              <div className="text-sm mb-2">{mood === "worse" ? "Sorry to hear that. Want to book a follow-up?" : "Great. Want a quick check-in?"}</div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => { toast.success("Appointment requested"); setMood(null); }}>Book Appointment</Button>
                <Button size="sm" variant="outline" onClick={() => setMood(null)}>Maybe Later</Button>
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current medication */}
        <SectionCard
          title="Current Medication"
          action={<Button variant="ghost" size="sm" onClick={() => nav("/patient/prescriptions")}>View Full Prescription</Button>}
        >
          <ul className="space-y-3">
            {prescriptions.slice(0, 3).map((p) => (
              <li key={p.name} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <div className="w-9 h-9 rounded-lg bg-primary-soft text-primary grid place-items-center"><Pill className="w-4 h-4" /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{p.name} <span className="text-muted-foreground">• {p.dosage}</span></div>
                  <div className="text-xs text-muted-foreground truncate">{p.instructions}</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast.success(`Marked ${p.name} as taken`)}>Taken</Button>
              </li>
            ))}
          </ul>
        </SectionCard>

        {/* Appointment Request */}
        <SectionCard title="Request New Appointment">
          <Textarea placeholder="Describe your problem…" value={problem} onChange={(e) => setProblem(e.target.value)} className="mb-3" />
          <div className="text-xs text-muted-foreground mb-2">Symptoms</div>
          <div className="flex flex-wrap gap-2 mb-4">
            {SYMPTOMS.map((s) => (
              <button key={s}
                onClick={() => setTags((t) => t.includes(s) ? t.filter((x) => x !== s) : [...t, s])}
                className={cn("text-xs px-3 py-1.5 rounded-full border transition-colors",
                  tags.includes(s) ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted")}>
                {s}
              </button>
            ))}
          </div>
          <div className="text-xs text-muted-foreground mb-2">Preferred timing</div>
          <div className="flex gap-2 mb-4">
            {TIMES.map((t) => (
              <button key={t} onClick={() => setTime(t)}
                className={cn("flex-1 text-sm py-2 rounded-lg border transition-colors",
                  time === t ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted")}>
                {t}
              </button>
            ))}
          </div>
          <Button className="w-full" disabled={!problem || !time} onClick={() => {
            toast.success("Appointment requested. Reception will confirm shortly.");
            setProblem(""); setTags([]); setTime(null);
          }}>Request Appointment</Button>
        </SectionCard>
      </div>
    </div>
  );
}
