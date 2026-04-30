import { useState } from "react";
import { PageHeader, SectionCard, StatCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fees as initial } from "@/data/mock";
import { BadgeIndianRupee, Receipt, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export default function AdminFees() {
  const [list, setList] = useState(initial);
  const update = (code: string, amount: number) =>
    setList((l) => l.map((f) => f.code === code ? { ...f, amount } : f));
  return (
    <div className="space-y-6">
      <PageHeader title="Fees Management" subtitle="Define consultation/test fees and review billing overview." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Today's revenue" value="₹ 84,500" tone="success" icon={<BadgeIndianRupee className="w-5 h-5" />} />
        <StatCard label="Bills processed" value="34" tone="info" icon={<Receipt className="w-5 h-5" />} />
        <StatCard label="Avg per patient" value="₹ 2,485" tone="primary" icon={<TrendingUp className="w-5 h-5" />} />
      </div>

      <SectionCard title="Consultation fees">
        <ul className="divide-y">
          {list.map((f) => (
            <li key={f.code} className="py-3 flex items-center gap-4">
              <div className="flex-1">
                <div className="font-medium">{f.label}</div>
                <div className="text-xs text-muted-foreground font-mono">{f.code}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">₹</span>
                <Input type="number" className="w-28" value={f.amount}
                  onChange={(e) => update(f.code, Number(e.target.value))} />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 text-right">
          <Button onClick={() => toast.success("Fee schedule updated")}>Save changes</Button>
        </div>
      </SectionCard>
    </div>
  );
}
