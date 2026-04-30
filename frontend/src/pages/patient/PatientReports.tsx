import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { reports } from "@/data/mock";
import { Download, FileText, NotebookPen } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "BP", "Sugar", "X-ray"] as const;

export default function PatientReports() {
  const [filter, setFilter] = useState<typeof FILTERS[number]>("All");
  const list = reports.filter((r) => filter === "All" || r.type === filter);

  return (
    <div className="space-y-6">
      <PageHeader title="Medical Reports" subtitle="Filter, view and download your verified reports." />

      <SectionCard>
        <div className="flex flex-wrap gap-2 mb-5">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                filter === f ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted")}>
              {f}
            </button>
          ))}
        </div>
        <ul className="divide-y">
          {list.map((r) => (
            <li key={r.id} className="py-4 flex flex-wrap items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-muted grid place-items-center"><FileText className="w-5 h-5 text-primary" /></div>
              <div className="flex-1 min-w-[200px]">
                <div className="font-medium">{r.type} Report</div>
                <div className="text-sm text-muted-foreground">{r.date} • {r.doctor}</div>
              </div>
              <StatusBadge status={r.status} />
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => toast(`Notes for ${r.id}`)}><NotebookPen className="w-4 h-4 mr-1" />Notes</Button>
                <Button size="sm" variant="ghost" onClick={() => toast(`Prescription for ${r.id}`)}>Prescription</Button>
                <Button size="sm" onClick={() => toast.success(`${r.type} downloaded`)}><Download className="w-4 h-4 mr-1" />PDF</Button>
              </div>
            </li>
          ))}
          {list.length === 0 && <li className="py-8 text-center text-muted-foreground text-sm">No reports for this filter.</li>}
        </ul>
      </SectionCard>
    </div>
  );
}
