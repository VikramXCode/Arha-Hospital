import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { patients } from "@/data/mock";
import { toast } from "sonner";
import { Heart, Thermometer, Activity, Wind } from "lucide-react";

export default function NurseVitals() {
  const [selected, setSelected] = useState(patients[0].id);
  const p = patients.find((x) => x.id === selected)!;
  const [v, setV] = useState({ hr: "82", temp: "98.6", bp: "120/80", spo2: "98", weight: "68" });

  return (
    <div className="space-y-6">
      <PageHeader title="Record Vitals" subtitle="Capture pre-consultation vitals for patients." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Select patient">
          <ul className="space-y-1">
            {patients.map((x) => (
              <li key={x.id}>
                <button onClick={() => setSelected(x.id)}
                  className={"w-full text-left p-3 rounded-lg flex items-center gap-3 " + (selected === x.id ? "bg-primary-soft" : "hover:bg-muted")}>
                  <div className="w-9 h-9 rounded-full bg-secondary text-secondary-foreground grid place-items-center text-xs font-semibold">
                    {x.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{x.name}</div>
                    <div className="text-xs text-muted-foreground">{x.time}</div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title={`Vitals for ${p.name}`} className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { k: "hr", label: "Heart rate (bpm)", icon: Heart },
              { k: "temp", label: "Temperature (°F)", icon: Thermometer },
              { k: "bp", label: "Blood pressure", icon: Activity },
              { k: "spo2", label: "SpO₂ (%)", icon: Wind },
              { k: "weight", label: "Weight (kg)", icon: Activity },
            ].map((f) => (
              <div key={f.k}>
                <Label className="text-xs flex items-center gap-1.5"><f.icon className="w-3.5 h-3.5 text-primary" />{f.label}</Label>
                <Input className="mt-1.5" value={(v as any)[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={() => toast.success(`Vitals saved for ${p.name}`)}>Save Vitals</Button>
            <Button variant="outline" onClick={() => toast(`${p.name} marked ready for doctor`)}>Mark Ready</Button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
