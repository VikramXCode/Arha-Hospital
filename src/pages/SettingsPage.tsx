import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

export default function SettingsPage({ role }: { role: string }) {
  const [prefs, setPrefs] = useState({ notif: true, email: true, sms: false, dark: false, marketing: false });
  const update = (k: keyof typeof prefs) => (v: boolean) => {
    setPrefs((p) => ({ ...p, [k]: v }));
    toast.success("Preferences saved");
    if (k === "dark") document.documentElement.classList.toggle("dark", v);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle={`Preferences for ${role}.`} />
      <SectionCard title="Notifications">
        {[
          { k: "notif", label: "Push notifications" },
          { k: "email", label: "Email updates" },
          { k: "sms", label: "SMS alerts" },
          { k: "marketing", label: "Marketing & tips" },
        ].map((p) => (
          <div key={p.k} className="flex items-center justify-between py-3 border-b last:border-0">
            <Label>{p.label}</Label>
            <Switch checked={(prefs as any)[p.k]} onCheckedChange={update(p.k as any)} />
          </div>
        ))}
      </SectionCard>
      <SectionCard title="Appearance">
        <div className="flex items-center justify-between">
          <Label>Dark mode</Label>
          <Switch checked={prefs.dark} onCheckedChange={update("dark")} />
        </div>
      </SectionCard>
    </div>
  );
}
