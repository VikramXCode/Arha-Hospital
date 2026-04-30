import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { fees, testCatalog } from "@/data/mock";
import { toast } from "sonner";

const initial = [
  { id: "B-501", patient: "Maya Joshi", doctor: "Dr. Karthik N.", consult: "CON-FUP", tests: ["BLD-002"], status: "Pending" },
  { id: "B-502", patient: "Vikram Rao", doctor: "Dr. Meera Iyer", consult: "CON-SPL", tests: ["CAR-001"], status: "Pending" },
  { id: "B-503", patient: "Aarav Sharma", doctor: "Dr. Meera Iyer", consult: "CON-GEN", tests: ["RAD-001"], status: "Pending" },
];

export default function ReceptionBilling() {
  const [bills, setBills] = useState(initial);

  const total = (b: typeof initial[number]) => {
    const c = fees.find((f) => f.code === b.consult)!.amount;
    const t = b.tests.reduce((sum, code) => sum + (testCatalog.find((x) => x.code === code)?.fee ?? 0), 0);
    return c + t;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Billing" subtitle="Generate invoices for completed consultations." />
      <SectionCard>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="text-left font-medium px-5 py-3">Bill</th>
                <th className="text-left font-medium py-3">Patient</th>
                <th className="text-left font-medium py-3">Items</th>
                <th className="text-right font-medium py-3">Total</th>
                <th className="text-left font-medium py-3">Status</th>
                <th className="text-right font-medium px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b.id} className="border-b last:border-0">
                  <td className="px-5 py-3 font-medium">#{b.id}</td>
                  <td className="py-3">{b.patient}<div className="text-xs text-muted-foreground">{b.doctor}</div></td>
                  <td className="py-3 text-xs">
                    {fees.find((f) => f.code === b.consult)?.label}
                    {b.tests.map((t) => <div key={t}>{testCatalog.find((x) => x.code === t)?.name}</div>)}
                  </td>
                  <td className="py-3 text-right font-display font-semibold">₹ {total(b)}</td>
                  <td className="py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-5 py-3 text-right">
                    {b.status === "Pending" && (
                      <Button size="sm" onClick={() => {
                        setBills((l) => l.map((x) => x.id === b.id ? { ...x, status: "Completed" } : x));
                        toast.success(`Invoice ${b.id} settled`);
                      }}>Mark Paid</Button>
                    )}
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
