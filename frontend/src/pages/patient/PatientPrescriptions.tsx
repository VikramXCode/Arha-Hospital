import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { prescriptions } from "@/data/mock";
import { Pill, Download } from "lucide-react";
import { toast } from "sonner";

export default function PatientPrescriptions() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        subtitle="Active and past prescriptions issued by your doctors."
        actions={<Button variant="outline" onClick={() => toast.success("Prescription PDF downloaded")}><Download className="w-4 h-4 mr-1" />Download</Button>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {prescriptions.map((p) => (
          <SectionCard key={p.name}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-soft text-primary grid place-items-center"><Pill className="w-5 h-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="font-display font-semibold">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.type} • {p.dosage}</div>
                <p className="text-sm mt-3">{p.instructions}</p>
              </div>
            </div>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
