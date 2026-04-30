import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { patients, testCatalog } from "@/data/mock";
import { Heart, Thermometer, Activity, Plus, X, Phone } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toast } from "sonner";

const pastVisits = [
  { date: "12 Mar 2026", diagnosis: "Viral fever", prescription: "Paracetamol, fluids", reports: "CBC normal", vitals: "BP 118/76 • HR 78" },
  { date: "20 Jan 2026", diagnosis: "Allergic rhinitis", prescription: "Cetirizine 10 mg", reports: "—", vitals: "BP 120/80" },
];

export default function DoctorConsultation() {
  const p = patients[0];
  const [meds, setMeds] = useState<{ name: string; dosage: string; timing: string }[]>([
    { name: "Paracetamol", dosage: "500 mg", timing: "Twice daily after food" },
  ]);
  const [newMed, setNewMed] = useState({ name: "", dosage: "", timing: "" });
  const [tests, setTests] = useState<string[]>(["X-ray Chest"]);
  const [diagnosis, setDiagnosis] = useState("Suspected viral infection. Awaiting test confirmation.");

  const addMed = () => {
    if (!newMed.name || !newMed.dosage) return;
    setMeds([...meds, newMed]); setNewMed({ name: "", dosage: "", timing: "" });
    toast.success("Medicine added");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Consultation" subtitle="Active session with patient." />

      <SectionCard>
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-14 h-14 rounded-full gradient-primary text-primary-foreground grid place-items-center font-display font-bold">
            {p.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="font-display font-semibold text-lg">{p.name}</div>
            <div className="text-sm text-muted-foreground">{p.age} yrs • {p.gender === "M" ? "Male" : "Female"} • #{p.id}</div>
            <div className="text-sm text-muted-foreground inline-flex items-center gap-1 mt-1"><Phone className="w-3.5 h-3.5" />{p.phone}</div>
          </div>
          <StatusBadge status="In Progress" />
          <Button onClick={() => toast.success("Consultation resumed")}>Resume</Button>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5">
          {[
            { icon: Heart, label: "Heart rate", value: "82 bpm", tone: "text-destructive", state: "Normal" },
            { icon: Thermometer, label: "Temperature", value: "99.2 °F", tone: "text-warning", state: "Slight" },
            { icon: Activity, label: "BP", value: "120/80", tone: "text-success", state: "Normal" },
          ].map((v) => (
            <div key={v.label} className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground"><v.icon className={`w-4 h-4 ${v.tone}`} />{v.label}</div>
              <div className="font-display font-bold text-xl mt-1">{v.value}</div>
              <div className="text-xs text-muted-foreground">{v.state}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Diagnosis & Notes">
          <Textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="min-h-32" />
          <div className="mt-3 text-xs text-muted-foreground">Saved automatically.</div>
        </SectionCard>

        <SectionCard title="Prescription">
          <ul className="space-y-2 mb-4">
            {meds.map((m, i) => (
              <li key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{m.name} • {m.dosage}</div>
                  <div className="text-xs text-muted-foreground truncate">{m.timing}</div>
                </div>
                <button onClick={() => setMeds(meds.filter((_, x) => x !== i))} className="text-muted-foreground hover:text-destructive"><X className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Input placeholder="Medicine" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} />
            <Input placeholder="Dosage" value={newMed.dosage} onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })} />
            <Input placeholder="Timing" value={newMed.timing} onChange={(e) => setNewMed({ ...newMed, timing: e.target.value })} />
          </div>
          <Button size="sm" className="mt-3" onClick={addMed}><Plus className="w-4 h-4 mr-1" />Add</Button>
        </SectionCard>
      </div>

      <SectionCard title="Tests & Scans">
        <div className="flex flex-wrap gap-2 mb-3">
          {tests.map((t) => (
            <span key={t} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-soft text-primary text-xs">
              {t}<button onClick={() => setTests(tests.filter((x) => x !== t))}><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
        <div className="text-xs text-muted-foreground mb-2">Quick assign</div>
        <div className="flex flex-wrap gap-2">
          {testCatalog.map((t) => (
            <button key={t.code}
              disabled={tests.includes(t.name)}
              onClick={() => { setTests([...tests, t.name]); toast.success(`${t.name} assigned to ${t.team}`); }}
              className="text-xs px-3 py-1.5 rounded-full border hover:bg-muted disabled:opacity-50">
              {t.name}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Past Visits">
        <Accordion type="single" collapsible>
          {pastVisits.map((v, i) => (
            <AccordionItem key={i} value={`v-${i}`}>
              <AccordionTrigger>
                <div className="flex items-center gap-3 text-left">
                  <span className="font-medium">{v.date}</span>
                  <span className="text-sm text-muted-foreground">— {v.diagnosis}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div><Label className="text-xs">Prescription</Label><div>{v.prescription}</div></div>
                  <div><Label className="text-xs">Reports</Label><div>{v.reports}</div></div>
                  <div className="sm:col-span-2"><Label className="text-xs">Vitals</Label><div>{v.vitals}</div></div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </SectionCard>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => toast("Patient placed on HOLD for tests")}>Hold for Tests</Button>
        <Button onClick={() => toast.success("Consultation ended. Sent to billing.")}>End Consultation</Button>
      </div>
    </div>
  );
}
