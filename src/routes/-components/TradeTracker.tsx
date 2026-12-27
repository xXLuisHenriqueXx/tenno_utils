import { useState } from "react";
import {
  Check,
  Coins,
  ExternalLink,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { SectionCard, SectionCountBadge } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useEconomyStore } from "@/stores/economy.store";
import type { TradeListingType } from "@/stores/economy.store";
import { getWarframeMarketUrl } from "@/utils/warframeMarket";
import type { BaseSectionProps } from "./section.types";

type TradeTrackerProps = BaseSectionProps;

export function TradeTracker({
  language,
  compact,
  ...sectionProps
}: TradeTrackerProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const sessionPlatinum = useEconomyStore((s) => s.sessionPlatinum);
  const tradeListings = useEconomyStore((s) => s.tradeListings);
  const adjustSessionPlatinum = useEconomyStore((s) => s.adjustSessionPlatinum);
  const resetSessionPlatinum = useEconomyStore((s) => s.resetSessionPlatinum);
  const addTradeListing = useEconomyStore((s) => s.addTradeListing);
  const removeTradeListing = useEconomyStore((s) => s.removeTradeListing);
  const completeTradeListing = useEconomyStore((s) => s.completeTradeListing);

  const [itemName, setItemName] = useState("");
  const [tradeType, setTradeType] = useState<TradeListingType>("sell");
  const [targetPlatinum, setTargetPlatinum] = useState("");

  const activeListings = tradeListings.filter((t) => !t.completed);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number.parseInt(targetPlatinum || "0", 10);
    const created = addTradeListing({
      itemName,
      type: tradeType,
      targetPlatinum: Number.isFinite(price) ? price : 0,
    });
    if (created) {
      setItemName("");
      setTargetPlatinum("");
    }
  };

  return (
    <SectionCard
      id="section-trade"
      title={copy.sections.trade}
      icon={<Coins className="size-4 text-cyan" aria-hidden="true" />}
      badge={<SectionCountBadge count={activeListings.length} />}
      language={language}
      compact={compact}
      {...sectionProps}
    >
      {/* Session Platinum Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan/30 bg-cyan/6 px-3 py-2.5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {isPt ? "Platina da Sessão" : "Session Platinum"}
          </p>
          <p
            className={cn(
              "font-mono text-lg font-bold tabular-nums",
              sessionPlatinum > 0
                ? "text-success"
                : sessionPlatinum < 0
                  ? "text-danger"
                  : "text-foreground",
            )}
          >
            {sessionPlatinum > 0 ? `+${sessionPlatinum}` : sessionPlatinum}p
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {[-10, -1, 1, 10, 50].map((delta) => (
            <Button
              key={delta}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => adjustSessionPlatinum(delta)}
              className="font-mono tabular-nums"
            >
              {delta > 0 ? `+${delta}` : delta}
            </Button>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              resetSessionPlatinum();
              toast.info(
                isPt ? "Saldo da sessão zerado." : "Session Platinum reset.",
              );
            }}
            title={isPt ? "Zerar sessão" : "Reset session"}
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isPt ? "Zerar sessão" : "Reset"}
            </span>
          </Button>
        </div>
      </div>

      {/* Add Trade Item Form */}
      <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-1.5">
        <div className="inline-flex rounded-lg border border-border bg-card/70 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setTradeType("sell")}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 font-medium transition-colors",
              tradeType === "sell"
                ? "bg-success/20 text-success"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isPt ? "Venda" : "Sell"}
          </button>
          <button
            type="button"
            onClick={() => setTradeType("buy")}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 font-medium transition-colors",
              tradeType === "buy"
                ? "bg-cyan/20 text-cyan"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isPt ? "Compra" : "Buy"}
          </button>
        </div>

        <input
          type="text"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder={
            isPt ? "Ex: Protea Prime Set" : "e.g. Protea Prime Set"
          }
          aria-label={isPt ? "Item de trade" : "Trade item name"}
          className="h-8 min-w-[140px] flex-1 rounded-lg border border-input bg-card/90 px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
        />

        <input
          type="number"
          min={0}
          max={999999}
          value={targetPlatinum}
          onChange={(e) => setTargetPlatinum(e.target.value)}
          placeholder="PL"
          aria-label={isPt ? "Preço alvo em Platina" : "Target Platinum"}
          className="h-8 w-16 rounded-lg border border-input bg-card/90 px-2 text-center font-mono text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
        />

        <Button type="submit" size="xs">
          <Plus className="size-3.5" aria-hidden="true" />
        </Button>
      </form>

      {/* Listings */}
      {tradeListings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-4 text-center text-xs text-muted-foreground">
          {isPt
            ? "Anote itens para vender/comprar com link direto para o warframe.market."
            : "Track items to sell/buy with direct links to warframe.market."}
        </p>
      ) : (
        <ScrollArea
          className={cn(tradeListings.length > 5 && "max-h-[260px] pr-2")}
        >
          <ul className="flex flex-col gap-1.5">
            {tradeListings.map((listing) => {
              const marketUrl = getWarframeMarketUrl(listing.itemName);
              return (
                <li
                  key={listing.id}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-elevated/55 px-2.5 py-2 text-xs",
                    listing.completed && "opacity-60",
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <Badge
                      variant={listing.type === "sell" ? "success" : "cyan"}
                      className="shrink-0 px-1.5 py-0 text-[10px]"
                    >
                      {listing.type === "sell"
                        ? isPt
                          ? "Venda"
                          : "Sell"
                        : isPt
                          ? "Compra"
                          : "Buy"}
                    </Badge>
                    <span
                      className={cn(
                        "truncate font-medium text-foreground",
                        listing.completed && "line-through text-muted-foreground",
                      )}
                    >
                      {listing.itemName}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-gold tabular-nums">
                      {listing.targetPlatinum}p
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <a
                      href={marketUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`warframe.market: ${listing.itemName}`}
                      title={`warframe.market (${listing.itemName})`}
                      className="inline-flex size-6 items-center justify-center rounded-md border border-border bg-card/70 text-cyan transition-colors hover:bg-muted"
                    >
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>

                    {!listing.completed && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => {
                          completeTradeListing(listing.id);
                          const deltaText =
                            listing.type === "sell"
                              ? `+${listing.targetPlatinum}p`
                              : `-${listing.targetPlatinum}p`;
                          toast.success(
                            `${listing.itemName} (${deltaText})`,
                          );
                        }}
                        aria-label={
                          listing.type === "sell"
                            ? isPt
                              ? "Marcar como vendido"
                              : "Mark as sold"
                            : isPt
                              ? "Marcar como comprado"
                              : "Mark as bought"
                        }
                        title={
                          listing.type === "sell"
                            ? isPt
                              ? "Vendido (+PL)"
                              : "Sold (+PL)"
                            : isPt
                              ? "Comprado (-PL)"
                              : "Bought (-PL)"
                        }
                        className="text-success hover:text-success"
                      >
                        <Check className="size-3" />
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => removeTradeListing(listing.id)}
                      aria-label={isPt ? "Remover item" : "Remove item"}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      )}
    </SectionCard>
  );
}
