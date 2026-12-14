import { CloudOff, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNow } from "@/hooks/useNow";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatRelativeAge } from "@/utils/countdown";

interface SyncStatusIndicatorProps {
  dataUpdatedAt: number;
  isFetching: boolean;
  isError: boolean;
  isOffline: boolean;
  hasCachedData: boolean;
  language: SupportedLanguage;
  className?: string;
}

/**
 * Isolated sync status indicator that subscribes to `useNow(1000)` locally
 * so relative-age updates never re-render the surrounding dashboard tree.
 */
export function SyncStatusIndicator({
  dataUpdatedAt,
  isFetching,
  isError,
  isOffline,
  hasCachedData,
  language,
  className,
}: SyncStatusIndicatorProps) {
  const now = useNow(1000);
  const copy = getUiCopy(language);
  const relativeAge = formatRelativeAge(dataUpdatedAt, now, language);
  const showOfflineCacheBadge = isOffline || (isError && hasCachedData);

  return (
    <div
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground sm:text-xs",
        className,
      )}
    >
      <span
        className={cn(
          "inline-block size-1.5 shrink-0 rounded-full",
          showOfflineCacheBadge
            ? "bg-warning"
            : isFetching
              ? "bg-primary animate-pulse"
              : hasCachedData
                ? "bg-success"
                : "bg-muted-foreground/60",
        )}
        aria-hidden="true"
      />
      <span className="truncate">{relativeAge}</span>

      {isFetching && hasCachedData && (
        <span className="inline-flex items-center gap-1 text-primary">
          <RefreshCw className="size-2.5 animate-spin" aria-hidden="true" />
          <span className="hidden sm:inline">{copy.refreshing}</span>
        </span>
      )}

      {showOfflineCacheBadge && (
        <Badge
          variant="warning"
          className="h-4 gap-1 px-1.5 py-0 text-[10px] leading-none"
        >
          <CloudOff className="size-2.5" aria-hidden="true" />
          <span>{copy.offlineCacheBadge}</span>
        </Badge>
      )}
    </div>
  );
}
