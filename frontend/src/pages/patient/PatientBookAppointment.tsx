import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";

const symptomsList = [
  "Fever", "Headache", "Cough", "Nausea", "Fatigue", "Body Ache", "Skin Rash"
];

export default function PatientBookAppointment() {
  const [description, setDescription] = useState("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [timing, setTiming] = useState<string>("");

  const toggleSymptom = (sym: string) => {
    setSymptoms(prev => 
      prev.includes(sym) ? prev.filter(s => s !== sym) : [...prev, sym]
    );
  };

  const handleSubmit = () => {
    if (!description || !timing) {
      toast.error("Please fill in the problem description and select preferred timing.");
      return;
    }
    toast.success("Appointment request submitted successfully!");
    // Clear form
    setDescription("");
    setSymptoms([]);
    setTiming("");
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Book Appointment" 
        subtitle="Request a new consultation with our doctors." 
      />

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <SectionCard title="Problem Description">
            <p className="text-sm text-muted-foreground mb-4">
              Please describe the reason for your visit in detail.
            </p>
            <Textarea 
              placeholder="E.g., I have been experiencing a mild fever and headache for the past 2 days..."
              className="min-h-[120px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </SectionCard>

          <SectionCard title="Common Symptoms">
            <p className="text-sm text-muted-foreground mb-4">
              Select any symptoms you are currently experiencing (optional).
            </p>
            <div className="flex flex-wrap gap-2">
              {symptomsList.map(sym => (
                <Toggle 
                  key={sym} 
                  variant="outline" 
                  pressed={symptoms.includes(sym)}
                  onPressedChange={() => toggleSymptom(sym)}
                  className="rounded-full"
                >
                  {sym}
                </Toggle>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Preferred Timing">
            <p className="text-sm text-muted-foreground mb-4">
              When would you prefer to schedule this appointment?
            </p>
            <ToggleGroup type="single" value={timing} onValueChange={setTiming} className="justify-start">
              <ToggleGroupItem value="morning" className="px-6 rounded-lg border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                Morning
              </ToggleGroupItem>
              <ToggleGroupItem value="afternoon" className="px-6 rounded-lg border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                Afternoon
              </ToggleGroupItem>
              <ToggleGroupItem value="evening" className="px-6 rounded-lg border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                Evening
              </ToggleGroupItem>
            </ToggleGroup>
          </SectionCard>
        </div>

        <div className="sticky top-6 h-fit">
          <SectionCard title="Summary">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Timing</h4>
                <p className="text-sm text-muted-foreground capitalize">
                  {timing || "Not selected"}
                </p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-1">Symptoms Selected</h4>
                <p className="text-sm text-muted-foreground">
                  {symptoms.length > 0 ? symptoms.join(", ") : "None"}
                </p>
              </div>

              <div className="pt-4 border-t">
                <Button className="w-full" size="lg" onClick={handleSubmit}>
                  <CalendarPlus className="mr-2 h-4 w-4" />
                  Request Appointment
                </Button>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
