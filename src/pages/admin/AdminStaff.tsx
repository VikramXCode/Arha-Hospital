import { useState } from "react";
import { PageHeader, SectionCard, StatusBadge } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { staff as initial } from "@/data/mock";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const ROLES = ["Doctor", "Nurse", "Receptionist", "Medical Team", "Admin"];

export default function AdminStaff() {
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", role: "Doctor", dept: "" });

  const add = () => {
    setList((l) => [...l, { id: `S-${l.length + 10}`, name: form.name, role: form.role, dept: form.dept, status: "Active" }]);
    setForm({ name: "", role: "Doctor", dept: "" });
    setOpen(false);
    toast.success("Staff added");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Staff Management" subtitle="Add, edit and assign roles to staff."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-1" />Add staff</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add staff member</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><Label>Role</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Department</Label><Input value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} /></div>
              </div>
              <DialogFooter><Button onClick={add} disabled={!form.name || !form.dept}>Add</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <SectionCard>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="text-left font-medium px-5 py-3">ID</th>
                <th className="text-left font-medium py-3">Name</th>
                <th className="text-left font-medium py-3">Role</th>
                <th className="text-left font-medium py-3">Department</th>
                <th className="text-left font-medium py-3">Status</th>
                <th className="text-right font-medium px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs">{s.id}</td>
                  <td className="py-3 font-medium">{s.name}</td>
                  <td className="py-3">{s.role}</td>
                  <td className="py-3">{s.dept}</td>
                  <td className="py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="icon"
                      onClick={() => { setList((l) => l.filter((x) => x.id !== s.id)); toast.success("Removed"); }}>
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
