import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

export default function StaffProfile({ role }: { role: string }) {
  const { person } = useApp();
  const [form, setForm] = useState({
    name: person, phone: "+91 98XXX 00000", email: `${person.split(" ")[0].toLowerCase()}@arha.health`,
    role, dept: "—", license: "MED-XXXX-2026",
  });
  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" subtitle={`Manage your ${role} profile and credentials.`} />
      <SectionCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["name", "phone", "email", "role", "dept", "license"] as const).map((k) => (
            <div key={k}>
              <Label className="capitalize">{k === "dept" ? "Department" : k}</Label>
              <Input className="mt-1.5" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <div className="mt-5 text-right">
          <Button onClick={() => toast.success("Profile updated")}>Save changes</Button>
        </div>
      </SectionCard>
    </div>
  );
}
