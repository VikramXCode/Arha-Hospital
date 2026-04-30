import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Crown } from "lucide-react";
import { toast } from "sonner";

interface Sub { id: string; name: string; relation: string; age: number; primary?: boolean }

const initial: Sub[] = [
  { id: "U-1", name: "Aarav Sharma", relation: "Self", age: 34, primary: true },
  { id: "U-2", name: "Riya Sharma", relation: "Daughter", age: 8 },
  { id: "U-3", name: "Lakshmi Sharma", relation: "Mother", age: 62 },
];

export default function PatientAccounts() {
  const [accs, setAccs] = useState<Sub[]>(initial);
  const [otpOpen, setOtpOpen] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [newAcc, setNewAcc] = useState({ name: "", relation: "", age: "" });

  const transfer = (id: string) => {
    if (otp !== "1234") { toast.error("Invalid OTP. (Hint: 1234)"); return; }
    setAccs((a) => a.map((x) => ({ ...x, primary: x.id === id })));
    setOtpOpen(null); setOtp("");
    toast.success("Ownership transferred");
  };

  const addAcc = () => {
    if (accs.find((a) => a.name.toLowerCase() === newAcc.name.toLowerCase())) {
      toast.error("Account with this name already exists");
      return;
    }
    setAccs((a) => [...a, { id: `U-${a.length + 1}`, name: newAcc.name, relation: newAcc.relation, age: Number(newAcc.age) }]);
    setNewAcc({ name: "", relation: "", age: "" });
    toast.success("Sub-account added");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Family Accounts" subtitle="Manage primary and sub-accounts under your phone number." />

      <SectionCard title="Add Sub-account">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input placeholder="Full name" value={newAcc.name} onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} />
          <Input placeholder="Relation" value={newAcc.relation} onChange={(e) => setNewAcc({ ...newAcc, relation: e.target.value })} />
          <Input placeholder="Age" type="number" value={newAcc.age} onChange={(e) => setNewAcc({ ...newAcc, age: e.target.value })} />
          <Button onClick={addAcc} disabled={!newAcc.name || !newAcc.relation || !newAcc.age}>
            <Plus className="w-4 h-4 mr-1" />Add
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Members">
        <ul className="divide-y">
          {accs.map((a) => (
            <li key={a.id} className="py-4 flex flex-wrap items-center gap-4">
              <div className="w-10 h-10 rounded-full gradient-primary text-primary-foreground grid place-items-center font-semibold">
                {a.name.split(" ").map((s) => s[0]).join("").slice(0,2)}
              </div>
              <div className="flex-1 min-w-[180px]">
                <div className="font-medium flex items-center gap-2">
                  {a.name}
                  {a.primary && <span className="text-xs inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-soft text-primary"><Crown className="w-3 h-3" />Primary</span>}
                </div>
                <div className="text-sm text-muted-foreground">{a.relation} • {a.age} yrs</div>
              </div>
              <div className="flex gap-2">
                {!a.primary && (
                  <Dialog open={otpOpen === a.id} onOpenChange={(o) => { if (!o) { setOtpOpen(null); setOtp(""); } }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setOtpOpen(a.id)}>Make primary</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>OTP Verification</DialogTitle></DialogHeader>
                      <p className="text-sm text-muted-foreground">Enter the OTP sent to your registered mobile to transfer ownership.</p>
                      <Input placeholder="Enter OTP (try 1234)" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={4} />
                      <DialogFooter>
                        <Button variant="outline" onClick={() => { setOtpOpen(null); setOtp(""); }}>Cancel</Button>
                        <Button onClick={() => transfer(a.id)}>Verify & Transfer</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
                <Button variant="ghost" size="sm" onClick={() => toast("Conversion to separate account requested")}>Convert</Button>
                {!a.primary && (
                  <Button variant="ghost" size="sm" className="text-destructive"
                    onClick={() => { setAccs((s) => s.filter((x) => x.id !== a.id)); toast.success("Removed"); }}>
                    Remove
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
