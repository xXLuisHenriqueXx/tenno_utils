import type { SupportedLanguage } from "@/lib/api/config";

export interface BaseSectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  compact: boolean;
  language: SupportedLanguage;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  isStale?: boolean;
  staleLabel?: string;
}
