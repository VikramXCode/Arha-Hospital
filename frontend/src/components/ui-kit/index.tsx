import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, tone = "info", icon }: {
  label: string; value: ReactNode; hint?: string;
  tone?: "info" | "success" | "warning" | "destructive" | "primary";
  icon?: ReactNode;
}) {
  const tones: Record<string, string> = {
    info: "bg-info-soft text-info",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    destructive: "bg-destructive/10 text-destructive",
    primary: "bg-primary-soft text-primary",
  };
  return (
    <div className="card-elevated p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-2xl font-display font-bold mt-1">{value}</div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
        </div>
        {icon && <div className={cn("w-10 h-10 grid place-items-center rounded-lg", tones[tone])}>{icon}</div>}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Completed: "bg-success-soft text-success",
    Verified: "bg-success-soft text-success",
    Active: "bg-success-soft text-success",
    Confirmed: "bg-info-soft text-info",
    Resumed: "bg-info-soft text-info",
    Arrived: "bg-info-soft text-info",
    Processing: "bg-info-soft text-info",
    "In Progress": "bg-info-soft text-info",
    Hold: "bg-warning-soft text-warning",
    Pending: "bg-warning-soft text-warning",
    Requested: "bg-warning-soft text-warning",
    Elevated: "bg-destructive/10 text-destructive",
    Alert: "bg-destructive/10 text-destructive",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
      map[status] ?? "bg-muted text-muted-foreground")}>
      <span className="status-dot bg-current opacity-80" />
      {status}
    </span>
  );
}

export function SectionCard({ title, action, children, className }: {
  title?: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={cn("card-elevated p-5", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h2 className="font-display font-semibold text-lg">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
