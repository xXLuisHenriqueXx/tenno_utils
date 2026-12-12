import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { WatchlistMatch } from "@/hooks/useWatchlistNotifications";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";

interface WatchlistPopoverProps {
  matches: WatchlistMatch[];
  favoritesCount: number;
  language: SupportedLanguage;
  onOpenSettings: () => void;
}

export function WatchlistPopover({
  matches,
  favoritesCount,
  language,
  onOpenSettings,
}: WatchlistPopoverProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  return (
    <Popover>
      <PopoverTrigger
        aria-label={copy.favorites}
        className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-card/70 text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <Star
          className={
            matches.length > 0 ? "size-4 fill-gold text-gold" : "size-4"
          }
          aria-hidden="true"
        />
        {matches.length > 0 && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-gold-foreground tabular-nums">
            {matches.length}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            {copy.favorites}
          </p>
          <Badge variant="secondary" className="tabular-nums">
            {favoritesCount}
          </Badge>
        </div>

        {matches.length > 0 ? (
          <ul className="space-y-1.5">
            {matches.map((match) => (
              <li
                key={match.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1.5 text-xs"
              >
                <span className="truncate font-medium text-foreground">
                  {match.itemLabel}
                </span>
                <Badge variant="gold" className="shrink-0 text-[10px]">
                  {match.source}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">
            {favoritesCount === 0
              ? isPt
                ? "Nenhum item monitorado ainda. Clique na estrela de um item ou abra as configurações."
                : "No watched items yet. Star any reward or open settings to add keywords."
              : isPt
                ? "Nenhum dos seus itens monitorados está ativo no momento."
                : "None of your watched items are currently active."}
          </p>
        )}

        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={onOpenSettings}
        >
          {isPt ? "Gerenciar favoritos" : "Manage watchlist"}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
