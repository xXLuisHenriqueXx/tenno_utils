import type * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  if (compact) {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-elevated/45 px-3 py-2 text-left",
          className,
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted/70 text-muted-foreground">
            {icon ?? <Inbox className="size-3.5" aria-hidden="true" />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {title}
            </p>
            {description && (
              <p className="truncate text-[11px] text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-elevated/40 px-4 py-4 text-center",
        className,
      )}
    >
      <div className="flex size-8 items-center justify-center rounded-full bg-muted/70 text-muted-foreground">
        {icon ?? <Inbox className="size-4" aria-hidden="true" />}
      </div>
      <div className="space-y-0.5">
        <p className="text-xs font-medium text-foreground">{title}</p>
        {description && (
          <p className="max-w-sm text-[11px] text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
