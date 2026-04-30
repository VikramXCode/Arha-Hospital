import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import { Role, ROLES, initialNotifications } from "@/data/mock";

interface Notif { id: number; title: string; body: string; time: string; read: boolean; category: string }

interface AppCtx {
  role: Role;
  setRole: (r: Role) => void;
  person: string;
  initials: string;
  notifications: Notif[];
  unreadCount: number;
  markAllRead: () => void;
  toggleRead: (id: number) => void;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("patient");
  const [notifications, setNotifications] = useState<Notif[]>(initialNotifications);

  const profile = ROLES.find((r) => r.id === role)!;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = useMemo<AppCtx>(() => ({
    role,
    setRole,
    person: profile.person,
    initials: profile.initials,
    notifications,
    unreadCount,
    markAllRead: () => setNotifications((n) => n.map((x) => ({ ...x, read: true }))),
    toggleRead: (id) => setNotifications((n) => n.map((x) => x.id === id ? { ...x, read: !x.read } : x)),
  }), [role, notifications, profile, unreadCount]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}
