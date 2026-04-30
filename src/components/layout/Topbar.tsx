import { useState } from "react";
import { Bell, Search, ChevronDown } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ROLES, Role } from "@/data/mock";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLE_HOMES: Record<Role, string> = {
  patient: "/patient",
  doctor: "/doctor",
  receptionist: "/reception",
  nurse: "/nurse",
  medical: "/medical",
  admin: "/admin",
};

export function Topbar() {
  const { role, setRole, person, initials, notifications, unreadCount, markAllRead, toggleRead } = useApp();
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const currentRole = ROLES.find((r) => r.id === role)!;

  return (
    <header className="h-16 border-b bg-card/70 backdrop-blur sticky top-0 z-30">
      <div className="h-full px-4 md:px-6 flex items-center gap-3">
        <div className="flex-1 max-w-xl relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search patients, reports, tests…"
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-muted/60 border border-transparent focus:bg-card focus:border-input outline-none text-sm"
          />
        </div>

        {/* Role switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <span className="status-dot bg-primary" />
              <span className="hidden sm:inline">{currentRole.label}</span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Switch role</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {ROLES.map((r) => (
              <DropdownMenuItem key={r.id} onClick={() => { setRole(r.id); nav(ROLE_HOMES[r.id]); }}>
                <span className={cn("status-dot mr-2", r.id === role ? "bg-primary" : "bg-muted-foreground/40")} />
                {r.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <Popover>
          <PopoverTrigger asChild>
            <button className="relative w-10 h-10 grid place-items-center rounded-lg hover:bg-muted transition-colors" aria-label="Notifications">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-destructive ring-2 ring-card animate-pulse-soft" />
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="px-4 py-3 flex items-center justify-between border-b">
              <div className="font-semibold text-sm">Notifications</div>
              <button onClick={markAllRead} className="text-xs text-primary hover:underline">Mark all read</button>
            </div>
            <ul className="max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <li key={n.id}>
                  <button onClick={() => toggleRead(n.id)}
                    className={cn("w-full text-left px-4 py-3 hover:bg-muted transition-colors flex gap-3",
                      !n.read && "bg-primary-soft/40")}>
                    <span className={cn("mt-1.5 status-dot", n.read ? "bg-muted-foreground/30" : "bg-primary")} />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <span className="text-sm font-medium truncate">{n.title}</span>
                        <span className="text-[11px] text-muted-foreground shrink-0">{n.time}</span>
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-2">{n.body}</div>
                      <div className="text-[11px] text-primary mt-1">{n.category}</div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg hover:bg-muted px-2 py-1.5 transition-colors">
              <div className="w-8 h-8 rounded-full gradient-primary grid place-items-center text-primary-foreground text-xs font-semibold">
                {initials}
              </div>
              <span className="hidden md:block text-sm font-medium">{person}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{person}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => nav(`${ROLE_HOMES[role]}${role === "patient" ? "/profile" : "/profile"}`)}>Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => nav(`${ROLE_HOMES[role]}/settings`)}>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">Sign out (demo)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
