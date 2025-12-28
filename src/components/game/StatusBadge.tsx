import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "active" | "missed_today" | "eliminated";
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const styles = {
    active: "bg-hp/20 text-hp border-hp/40",
    missed_today: "bg-xp/20 text-xp border-xp/40",
    eliminated: "bg-destructive/20 text-destructive border-destructive/40",
  };

  const labels = {
    active: "Active",
    missed_today: "Missed Today",
    eliminated: "Eliminated",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border",
        styles[status],
        className
      )}
    >
      {labels[status]}
    </span>
  );
}
