import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  language?: SupportedLanguage;
  className?: string;
}

export function ErrorState({
  title,
  description,
  onRetry,
  isRetrying = false,
  language = "pt",
  className,
}: ErrorStateProps) {
  const copy = getUiCopy(language);

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-destructive/8 px-4 py-6 text-center",
        className,
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-destructive/15 text-destructive">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">
          {title ?? copy.errorTitle}
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          {description ?? copy.errorFallback}
        </p>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={isRetrying}
        >
          <RefreshCw className={cn("size-3.5", isRetrying && "animate-spin")} />
          {copy.tryAgain}
        </Button>
      )}
    </div>
  );
}
