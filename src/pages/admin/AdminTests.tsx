import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { testCatalog as initial } from "@/data/mock";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

export default function AdminTests() {
  const [list, setList] = useState(initial);
  const [form, setForm] = useState({ code: "", name: "", fee: "", team: "" });
  const add = () => {
    if (!form.code || !form.name) return;
    setList((l) => [...l, { code: form.code, name: form.name, fee: Number(form.fee), team: form.team }]);
    setForm({ code: "", name: "", fee: "", team: "" });
    toast.success("Test added");
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Test Management" subtitle="Define tests and assign labs/teams." />
      <SectionCard title="Add test">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <Input placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input type="number" placeholder="Fee (₹)" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} />
          <Input placeholder="Team / Lab" value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} />
          <Button onClick={add}><Plus className="w-4 h-4 mr-1" />Add</Button>
        </div>
      </SectionCard>

      <SectionCard title="Catalog">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="text-left font-medium px-5 py-3">Code</th>
                <th className="text-left font-medium py-3">Test</th>
                <th className="text-left font-medium py-3">Team</th>
                <th className="text-right font-medium py-3">Fee</th>
                <th className="text-right font-medium px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.code} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs">{t.code}</td>
                  <td className="py-3 font-medium">{t.name}</td>
                  <td className="py-3">{t.team}</td>
                  <td className="py-3 text-right font-display font-semibold">₹ {t.fee}</td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="icon"
                      onClick={() => { setList((l) => l.filter((x) => x.code !== t.code)); toast.success("Removed"); }}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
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
