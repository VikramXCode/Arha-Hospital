import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patients } from "@/data/mock";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DoctorPatients() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const list = patients.filter((p) => `${p.name} ${p.id} ${p.symptoms.join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader title="Patients" subtitle="All assigned and recent patients." />
      <SectionCard>
        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by name, ID or symptom" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="text-left font-medium px-5 py-3">Patient</th>
                <th className="text-left font-medium py-3">Age/Sex</th>
                <th className="text-left font-medium py-3">Time</th>
                <th className="text-left font-medium py-3">Symptoms</th>
                <th className="text-left font-medium py-3">Status</th>
                <th className="text-right font-medium px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-5 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">#{p.id}</div>
                  </td>
                  <td className="py-3">{p.age}/{p.gender}</td>
                  <td className="py-3">{p.time}</td>
                  <td className="py-3"><span className="text-xs">{p.symptoms.join(", ")}</span></td>
                  <td className="py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => nav("/doctor/consultation")}>Open</Button>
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
