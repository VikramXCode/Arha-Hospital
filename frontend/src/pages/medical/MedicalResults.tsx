import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { tests } from "@/data/mock";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";

export default function MedicalResults() {
  const completed = tests.filter((t) => t.status === "Completed");
  return (
    <div className="space-y-6">
      <PageHeader title="Test Results" subtitle="Upload & verify completed reports." />
      <SectionCard>
        <ul className="divide-y">
          {completed.map((t) => (
            <li key={t.id} className="py-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[220px]">
                <div className="font-medium">{t.type} <span className="text-xs text-muted-foreground">#{t.id}</span></div>
                <div className="text-sm text-muted-foreground">{t.patient} • {t.assigned}</div>
              </div>
              <StatusBadge status="Verified" />
              <Button size="sm" variant="outline" onClick={() => toast.success(`Re-uploaded ${t.id}`)}><Upload className="w-4 h-4 mr-1" />Upload</Button>
              <Button size="sm" onClick={() => toast.success(`Downloaded ${t.id}`)}><Download className="w-4 h-4 mr-1" />Download</Button>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
