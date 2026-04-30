import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldCheck, KeyRound, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminSecurity() {
  const [opts, setOpts] = useState({ mfa: true, audit: true, sso: false });
  return (
    <div className="space-y-6">
      <PageHeader title="Security" subtitle="Hospital-wide security & access controls." />
      <SectionCard title="Policies">
        {[
          { k: "mfa", label: "Require MFA for staff", icon: KeyRound },
          { k: "audit", label: "Audit logs", icon: ShieldCheck },
          { k: "sso", label: "Single Sign-On (SSO)", icon: Users },
        ].map((p) => (
          <div key={p.k} className="flex items-center justify-between py-3 border-b last:border-0">
            <Label className="flex items-center gap-2"><p.icon className="w-4 h-4 text-primary" />{p.label}</Label>
            <Switch checked={(opts as any)[p.k]} onCheckedChange={(v) => { setOpts({ ...opts, [p.k]: v }); toast.success("Updated"); }} />
          </div>
        ))}
      </SectionCard>
      <SectionCard title="Recent access">
        <ul className="text-sm space-y-2 text-muted-foreground">
          <li>Dr. Meera Iyer signed in — 9:02 AM</li>
          <li>Priya Nair signed in — 8:45 AM</li>
          <li>Admin role updated for Anita Verma — Yesterday</li>
        </ul>
      </SectionCard>
    </div>
  );
}
