import { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Role } from "@/data/mock";
import {
  Activity, CalendarDays, ClipboardList, Home, Stethoscope, User2,
  Users, FlaskConical, Receipt, Settings, BellRing, LineChart, FileHeart,
  UserCog, Building2, ListChecks, BadgeIndianRupee, ShieldCheck, HeartPulse,
  CalendarPlus, Contact
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem { to: string; label: string; icon: React.ComponentType<{ className?: string }> }

const NAV: Record<Role, { section: string; items: NavItem[] }[]> = {
  patient: [{
    section: "Patient",
    items: [
      { to: "/patient", label: "Today", icon: Home },
      { to: "/patient/book", label: "Book Appointment", icon: CalendarPlus },
      { to: "/patient/appointments", label: "Appointments", icon: CalendarDays },
      { to: "/patient/prescriptions", label: "Prescriptions", icon: FileHeart },
      { to: "/patient/reports", label: "Medical Reports", icon: ClipboardList },
      { to: "/patient/accounts", label: "Family Accounts", icon: Users },
      { to: "/patient/profile", label: "Profile", icon: User2 },
      { to: "/patient/settings", label: "Settings", icon: Settings },
    ],
  }],
  doctor: [{
    section: "Doctor",
    items: [
      { to: "/doctor", label: "Today", icon: Home },
      { to: "/doctor/patients", label: "Patients", icon: Users },
      { to: "/doctor/consultation", label: "Consultation", icon: Stethoscope },
      { to: "/doctor/insights", label: "Insights", icon: LineChart },
      { to: "/doctor/profile", label: "Profile", icon: User2 },
      { to: "/doctor/settings", label: "Settings", icon: Settings },
    ],
  }],
  receptionist: [{
    section: "Reception",
    items: [
      { to: "/reception", label: "Dashboard", icon: Home },
      { to: "/reception/patients", label: "Patients", icon: Contact },
      { to: "/reception/queue", label: "Queue", icon: Users },
      { to: "/reception/requests", label: "Requests", icon: BellRing },
      { to: "/reception/billing", label: "Billing", icon: Receipt },
      { to: "/reception/profile", label: "Profile", icon: User2 },
      { to: "/reception/settings", label: "Settings", icon: Settings },
    ],
  }],
  nurse: [{
    section: "Nurse",
    items: [
      { to: "/nurse", label: "Dashboard", icon: Home },
      { to: "/nurse/vitals", label: "Vitals", icon: HeartPulse },
      { to: "/nurse/holds", label: "Holds & Tests", icon: ListChecks },
      { to: "/nurse/profile", label: "Profile", icon: User2 },
      { to: "/nurse/settings", label: "Settings", icon: Settings },
    ],
  }],
  medical: [{
    section: "Medical Team",
    items: [
      { to: "/medical", label: "Dashboard", icon: Home },
      { to: "/medical/queue", label: "Test Queue", icon: FlaskConical },
      { to: "/medical/results", label: "Results", icon: ClipboardList },
      { to: "/medical/profile", label: "Profile", icon: User2 },
      { to: "/medical/settings", label: "Settings", icon: Settings },
    ],
  }],
  admin: [{
    section: "Admin",
    items: [
      { to: "/admin", label: "Dashboard", icon: Home },
      { to: "/admin/staff", label: "Staff", icon: UserCog },
      { to: "/admin/tests", label: "Tests", icon: FlaskConical },
      { to: "/admin/fees", label: "Fees", icon: BadgeIndianRupee },
      { to: "/admin/hospital", label: "Hospital", icon: Building2 },
      { to: "/admin/security", label: "Security", icon: ShieldCheck },
      { to: "/admin/settings", label: "Settings", icon: Settings },
    ],
  }],
};

export function Sidebar({ children: _ }: { children?: ReactNode } = {}) {
  const { role } = useApp();
  const sections = NAV[role];
  const { pathname } = useLocation();

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r bg-sidebar">
      <div className="flex items-center gap-2 px-5 h-16 border-b">
        <div className="w-9 h-9 rounded-lg gradient-primary grid place-items-center text-primary-foreground">
          <Activity className="w-5 h-5" />
        </div>
        <div className="leading-tight">
          <div className="font-display font-bold text-foreground">Arha</div>
          <div className="text-xs text-muted-foreground">Hospital</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {sections.map((sec) => (
          <div key={sec.section}>
            <div className="px-3 text-[11px] uppercase tracking-wider text-muted-foreground mb-2">{sec.section}</div>
            <ul className="space-y-1">
              {sec.items.map((it) => {
                const active = pathname === it.to || (it.to !== `/${role}` && pathname.startsWith(it.to));
                return (
                  <li key={it.to}>
                    <NavLink to={it.to} end={it.to === `/${role === "receptionist" ? "reception" : role}`}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                          : "text-sidebar-foreground hover:bg-sidebar-accent/60"
                      )}>
                      <it.icon className="w-4 h-4" />
                      <span>{it.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t">
        <div className="rounded-lg gradient-soft p-3 text-xs text-secondary-foreground">
          <div className="font-medium mb-0.5">Need help?</div>
          <div className="text-muted-foreground">Contact support@arha.health</div>
        </div>
      </div>
    </aside>
  );
}
