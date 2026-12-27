import { ChevronDown, History, Pin } from "lucide-react";
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";

export interface SectionCardProps {
  id?: string;
  title: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  pinned?: boolean;
  onTogglePin?: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  isLoading?: boolean;
  skeleton?: React.ReactNode;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  isStale?: boolean;
  staleLabel?: string;
  compact?: boolean;
  language?: SupportedLanguage;
  className?: string;
  contentClassName?: string;
  children?: React.ReactNode;
}

export function SectionCard({
  id,
  title,
  icon,
  badge,
  actions,
  pinned = false,
  onTogglePin,
  open,
  defaultOpen = true,
  onOpenChange,
  isLoading = false,
  skeleton,
  isError = false,
  errorMessage,
  onRetry,
  isRetrying = false,
  isEmpty = false,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  isStale = false,
  staleLabel,
  compact = false,
  language = "pt",
  className,
  contentClassName,
  children,
}: SectionCardProps) {
  const copy = getUiCopy(language);

  const renderBody = () => {
    if (isLoading) {
      return (
        skeleton ?? (
          <div className="space-y-2.5" aria-busy="true">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        )
      );
    }

    if (isError) {
      return (
        <ErrorState
          description={errorMessage}
          onRetry={onRetry}
          isRetrying={isRetrying}
          language={language}
        />
      );
    }

    if (isEmpty) {
      return (
        <EmptyState
          compact
          icon={emptyIcon}
          title={emptyTitle ?? title}
          description={emptyDescription ?? ""}
          action={emptyAction}
        />
      );
    }

    return children;
  };

  return (
    <section
      id={id}
      aria-label={title}
      className={cn("scroll-mt-20 min-w-0", className)}
    >
      <Card
        size={compact ? "sm" : "default"}
        className="@container/card border-border/80 bg-card hover:border-border"
      >
        <Collapsible
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          className="flex min-h-0 flex-col gap-2.5"
        >
          <div className="flex min-h-[34px] items-center justify-between gap-2">
            <CollapsibleTrigger
              aria-label={open === false ? copy.expand : copy.collapse}
              className="flex min-h-[36px] min-w-0 flex-1 items-center gap-2 text-left"
            >
              {icon && (
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface-elevated text-muted-foreground">
                  {icon}
                </span>
              )}

              <h2 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
                {title}
              </h2>

              {badge && <span className="shrink-0">{badge}</span>}

              <ChevronDown
                className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-panel-open/trigger:rotate-180"
                aria-hidden="true"
              />
            </CollapsibleTrigger>

            {(actions || onTogglePin) && (
              <div className="flex shrink-0 items-center gap-1">
                {actions}
                {onTogglePin && (
                  <button
                    type="button"
                    onClick={onTogglePin}
                    aria-pressed={pinned}
                    aria-label={
                      pinned
                        ? language === "pt"
                          ? `Desafixar ${title} do Modo Gameplay`
                          : `Unpin ${title} from Gameplay Mode`
                        : language === "pt"
                          ? `Fixar ${title} no Modo Gameplay`
                          : `Pin ${title} to Gameplay Mode`
                    }
                    title={
                      pinned
                        ? language === "pt"
                          ? "Fixado no Modo Gameplay"
                          : "Pinned to Gameplay Mode"
                        : language === "pt"
                          ? "Fixar no Modo Gameplay"
                          : "Pin to Gameplay Mode"
                    }
                    className={cn(
                      "inline-flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-muted",
                      pinned
                        ? "text-gold"
                        : "text-muted-foreground/70 hover:text-foreground",
                    )}
                  >
                    <Pin
                      className={cn("size-3.5", pinned && "fill-current")}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            )}
          </div>

          {isStale && !isError && !isLoading && (
            <div className="flex items-center gap-1.5 text-[11px] text-warning">
              <History className="size-3 shrink-0" aria-hidden="true" />
              <span>{staleLabel ?? copy.staleBanner}</span>
            </div>
          )}

          <CollapsibleContent
            className={cn(
              "flex min-h-0 flex-1 flex-col gap-3",
              compact && "gap-2",
              contentClassName,
            )}
          >
            {renderBody()}
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </section>
  );
}

export function SectionCountBadge({ count }: { count: number }) {
  return (
    <Badge variant="secondary" className="px-2 py-0 text-[11px] tabular-nums">
      {count}
    </Badge>
  );
}
