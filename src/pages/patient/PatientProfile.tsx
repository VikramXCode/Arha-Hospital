import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

export default function PatientProfile() {
  const { person } = useApp();
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({
    name: person, phone: "+91 98XXX 11023", email: "aarav@example.com",
    address: "12, Lotus Apartments, Bengaluru 560001",
    dob: "1991-04-12", blood: "B+",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile"
        actions={
          edit ? (
            <>
              <Button variant="outline" onClick={() => setEdit(false)}>Cancel</Button>
              <Button onClick={() => { setEdit(false); toast.success("Profile updated"); }}>Save Changes</Button>
            </>
          ) : <Button onClick={() => setEdit(true)}>Edit Profile</Button>
        }
      />

      <SectionCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["name","phone","email","address","dob","blood"] as const).map((k) => (
            <div key={k}>
              <Label className="capitalize">{k === "dob" ? "Date of Birth" : k}</Label>
              <Input value={form[k]} onChange={set(k)} disabled={!edit} className="mt-1.5" />
            </div>
          ))}
        </div>
        <div className="mt-6 pt-5 border-t flex gap-2">
          <Button variant="destructive" onClick={() => toast("Account deletion request sent")}>Delete account</Button>
        </div>
      </SectionCard>
    </div>
  );
}
