import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function AdminHospital() {
  const [info, setInfo] = useState({
    name: "Arha Hospital", phone: "+91 80 4000 5000", email: "care@arha.health",
    address: "MG Road, Bengaluru, Karnataka 560001",
    about: "Multi-specialty hospital providing compassionate care since 2008.",
  });
  return (
    <div className="space-y-6">
      <PageHeader title="Hospital Info" subtitle="Public-facing hospital details." />
      <SectionCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><Label>Hospital name</Label><Input className="mt-1.5" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></div>
          <div><Label>Phone</Label><Input className="mt-1.5" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} /></div>
          <div><Label>Email</Label><Input className="mt-1.5" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} /></div>
          <div><Label>Address</Label><Input className="mt-1.5" value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} /></div>
          <div className="md:col-span-2"><Label>About</Label><Textarea className="mt-1.5" value={info.about} onChange={(e) => setInfo({ ...info, about: e.target.value })} /></div>
        </div>
        <div className="mt-5 text-right">
          <Button onClick={() => toast.success("Hospital info saved")}>Save</Button>
        </div>
      </SectionCard>
    </div>
  );
}
