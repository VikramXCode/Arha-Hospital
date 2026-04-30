import { PageHeader, SectionCard, StatCard } from "@/components/ui-kit";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { Stethoscope, TrendingUp, Users2, Clock } from "lucide-react";

const week = [
  { day: "Mon", patients: 18 }, { day: "Tue", patients: 22 }, { day: "Wed", patients: 16 },
  { day: "Thu", patients: 25 }, { day: "Fri", patients: 28 }, { day: "Sat", patients: 30 }, { day: "Sun", patients: 12 },
];
const conditions = [
  { name: "Fever", value: 28 }, { name: "BP", value: 18 },
  { name: "Diabetes", value: 14 }, { name: "Other", value: 22 },
];
const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--warning))", "hsl(var(--muted-foreground))"];

export default function DoctorInsights() {
  return (
    <div className="space-y-6">
      <PageHeader title="Insights" subtitle="Your performance and patient trends." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Patients this week" value="151" tone="primary" icon={<Users2 className="w-5 h-5" />} />
        <StatCard label="Consultations" value="148" tone="success" icon={<Stethoscope className="w-5 h-5" />} />
        <StatCard label="Avg duration" value="11 min" tone="info" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Satisfaction" value="4.8 / 5" tone="warning" icon={<TrendingUp className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Patients per day" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={week}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="patients" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Top conditions">
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={conditions} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {conditions.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Hourly load">
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={[
              { h: "9", v: 4 }, { h: "10", v: 6 }, { h: "11", v: 5 }, { h: "12", v: 3 },
              { h: "1", v: 2 }, { h: "2", v: 5 }, { h: "3", v: 7 }, { h: "4", v: 4 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="h" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="v" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </div>
  );
}
