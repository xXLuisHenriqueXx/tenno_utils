import { useMemo, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  MapPin,
  Minus,
  Pin,
  Plus,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SectionCard, SectionCountBadge } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  getWishlistGoalProgress,
  useTennoProfileStore,
} from "@/stores/tennoProfile.store";
import type { WishlistGoal } from "@/stores/tennoProfile.store";
import type { BaseSectionProps } from "./section.types";

type GoalTemplate = "blank" | "primeFrame" | "incarnon";

type FarmWishlistProps = BaseSectionProps;

function GoalCard({
  goal,
  compact,
  language,
  onTogglePinned,
  onToggleArchived,
  onRemoveGoal,
  onToggleSubItem,
  onIncrementSubItem,
  onDecrementSubItem,
  onAddSubItem,
  onRemoveSubItem,
}: {
  goal: WishlistGoal;
  compact: boolean;
  language: BaseSectionProps["language"];
  onTogglePinned: () => void;
  onToggleArchived: () => void;
  onRemoveGoal: () => void;
  onToggleSubItem: (subId: string) => void;
  onIncrementSubItem: (subId: string) => void;
  onDecrementSubItem: (subId: string) => void;
  onAddSubItem: (
    label: string,
    kind: "checkbox" | "counter",
    target?: number,
  ) => void;
  onRemoveSubItem: (subId: string) => void;
}) {
  const isPt = language === "pt";
  const [addingSub, setAddingSub] = useState(false);
  const [subLabel, setSubLabel] = useState("");
  const [subKind, setSubKind] = useState<"checkbox" | "counter">("checkbox");
  const [subTarget, setSubTarget] = useState("20");

  const progress = getWishlistGoalProgress(goal);

  const handleCreateSub = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = subLabel.trim();
    if (!trimmed) return;
    const parsedTarget = Number.parseInt(subTarget, 10);
    onAddSubItem(
      trimmed,
      subKind,
      subKind === "counter" && Number.isFinite(parsedTarget)
        ? Math.max(2, parsedTarget)
        : 1,
    );
    setSubLabel("");
    setAddingSub(false);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border border-border/80 bg-surface-elevated/55 transition-colors",
        compact ? "p-2.5" : "p-3",
        goal.pinned && !goal.archived && "border-gold/45 bg-gold/6",
        goal.archived && "opacity-70",
      )}
    >
      {/* Goal Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p
              className={cn(
                "truncate text-sm font-semibold text-foreground",
                (goal.archived || progress.isCompleted) &&
                  "text-muted-foreground line-through",
              )}
            >
              {goal.title}
            </p>
            {goal.pinned && !goal.archived && (
              <Badge variant="gold" className="h-4 px-1.5 py-0 text-[10px]">
                {isPt ? "Fixada" : "Pinned"}
              </Badge>
            )}
            <Badge
              variant={progress.isCompleted ? "success" : "secondary"}
              className="h-4 px-1.5 py-0 font-mono text-[10px] tabular-nums"
            >
              {progress.percent}%
            </Badge>
          </div>
          {goal.sourceNote && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
              <MapPin className="size-3 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">{goal.sourceNote}</span>
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {!goal.archived && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={onTogglePinned}
              aria-pressed={goal.pinned}
              aria-label={
                goal.pinned
                  ? isPt
                    ? "Desafixar meta"
                    : "Unpin goal"
                  : isPt
                    ? "Fixar meta"
                    : "Pin goal"
              }
              title={isPt ? "Fixar no topo" : "Pin to top"}
            >
              <Pin
                className={cn(
                  "size-3",
                  goal.pinned ? "fill-current text-gold" : "text-muted-foreground",
                )}
              />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onToggleArchived}
            aria-label={
              goal.archived
                ? isPt
                  ? "Restaurar meta"
                  : "Restore goal"
                : isPt
                  ? "Concluir / arquivar meta"
                  : "Complete / archive goal"
            }
            title={
              goal.archived
                ? isPt
                  ? "Restaurar"
                  : "Restore"
                : isPt
                  ? "Concluir / Arquivar"
                  : "Complete / Archive"
            }
          >
            {goal.archived ? (
              <ArchiveRestore className="size-3 text-primary" />
            ) : progress.isCompleted ? (
              <CheckCircle2 className="size-3 text-success" />
            ) : (
              <Archive className="size-3 text-muted-foreground" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onRemoveGoal}
            aria-label={isPt ? "Excluir meta" : "Delete goal"}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/80">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-200",
            progress.isCompleted ? "bg-success" : "bg-primary",
          )}
          style={{ width: `${progress.percent}%` }}
        />
      </div>

      {/* Sub-items */}
      {goal.subItems.length > 0 && (
        <ul className="flex flex-col gap-1">
          {goal.subItems.map((sub) => {
            const done = sub.current >= sub.target;
            const isCounter = sub.kind === "counter" && sub.target > 1;
            return (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card/60 px-2 py-1.5 text-xs"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={done}
                    onCheckedChange={() => onToggleSubItem(sub.id)}
                    aria-label={sub.label}
                  />
                  <span
                    className={cn(
                      "truncate text-foreground",
                      done && "text-muted-foreground line-through",
                    )}
                  >
                    {sub.label}
                  </span>
                </label>

                <div className="flex shrink-0 items-center gap-1">
                  {isCounter && (
                    <>
                      <button
                        type="button"
                        onClick={() => onDecrementSubItem(sub.id)}
                        disabled={sub.current <= 0}
                        aria-label={`${isPt ? "Diminuir" : "Decrease"} ${sub.label}`}
                        className="inline-flex size-5 cursor-pointer items-center justify-center rounded border border-border bg-card text-foreground hover:bg-muted disabled:opacity-40"
                      >
                        <Minus className="size-2.5" />
                      </button>
                      <span className="min-w-[38px] text-center font-mono text-[11px] font-semibold tabular-nums">
                        {sub.current}/{sub.target}
                      </span>
                      <button
                        type="button"
                        onClick={() => onIncrementSubItem(sub.id)}
                        disabled={sub.current >= sub.target}
                        aria-label={`${isPt ? "Aumentar" : "Increase"} ${sub.label}`}
                        className="inline-flex size-5 cursor-pointer items-center justify-center rounded border border-border bg-card text-foreground hover:bg-muted disabled:opacity-40"
                      >
                        <Plus className="size-2.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveSubItem(sub.id)}
                    aria-label={`${isPt ? "Remover" : "Remove"} ${sub.label}`}
                    className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground/70 hover:bg-muted hover:text-destructive"
                  >
                    <X className="size-2.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Inline Add Sub-item */}
      {!goal.archived && (
        <div>
          {addingSub ? (
            <form
              onSubmit={handleCreateSub}
              className="flex flex-wrap items-center gap-1.5"
            >
              <input
                type="text"
                value={subLabel}
                onChange={(e) => setSubLabel(e.target.value)}
                placeholder={
                  isPt
                    ? "Ex: Chassi ou Pathos Clamps..."
                    : "e.g. Chassis or Pathos Clamps..."
                }
                className="h-7 min-w-[130px] flex-1 rounded-md border border-input bg-card px-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
              />
              <button
                type="button"
                onClick={() =>
                  setSubKind((prev) =>
                    prev === "checkbox" ? "counter" : "checkbox",
                  )
                }
                className="h-7 cursor-pointer rounded-md border border-border bg-muted/50 px-2 text-[11px] font-medium text-foreground hover:bg-muted"
              >
                {subKind === "checkbox"
                  ? isPt
                    ? "Check"
                    : "Check"
                  : isPt
                    ? "Contador"
                    : "Counter"}
              </button>
              {subKind === "counter" && (
                <input
                  type="number"
                  min={2}
                  max={99999}
                  value={subTarget}
                  onChange={(e) => setSubTarget(e.target.value)}
                  className="h-7 w-14 rounded-md border border-input bg-card px-1.5 text-center font-mono text-xs text-foreground outline-none"
                />
              )}
              <Button type="submit" size="xs">
                <Plus className="size-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setAddingSub(false)}
              >
                <X className="size-3" />
              </Button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingSub(true)}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <Plus className="size-3" aria-hidden="true" />
              <span>{isPt ? "Adicionar peça / recurso" : "Add part / resource"}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function FarmWishlist({
  language,
  compact,
  ...sectionProps
}: FarmWishlistProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const wishlist = useTennoProfileStore((s) => s.wishlist);
  const addWishlistGoal = useTennoProfileStore((s) => s.addWishlistGoal);
  const removeWishlistGoal = useTennoProfileStore((s) => s.removeWishlistGoal);
  const toggleWishlistPinned = useTennoProfileStore(
    (s) => s.toggleWishlistPinned,
  );
  const toggleWishlistArchived = useTennoProfileStore(
    (s) => s.toggleWishlistArchived,
  );
  const addWishlistSubItem = useTennoProfileStore((s) => s.addWishlistSubItem);
  const removeWishlistSubItem = useTennoProfileStore(
    (s) => s.removeWishlistSubItem,
  );
  const toggleWishlistSubItem = useTennoProfileStore(
    (s) => s.toggleWishlistSubItem,
  );
  const incrementWishlistSubItem = useTennoProfileStore(
    (s) => s.incrementWishlistSubItem,
  );
  const decrementWishlistSubItem = useTennoProfileStore(
    (s) => s.decrementWishlistSubItem,
  );

  const [showForm, setShowForm] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [title, setTitle] = useState("");
  const [sourceNote, setSourceNote] = useState("");
  const [template, setTemplate] = useState<GoalTemplate>("primeFrame");

  const activeGoals = useMemo(
    () =>
      wishlist
        .filter((g) => !g.archived)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    [wishlist],
  );

  const archivedGoals = useMemo(
    () => wishlist.filter((g) => g.archived),
    [wishlist],
  );

  const displayedGoals = showArchived ? archivedGoals : activeGoals;

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const templateSubItems: Array<{
      label: string;
      kind: "checkbox" | "counter";
      target?: number;
    }> =
      template === "primeFrame"
        ? isPt
          ? [
              { label: "Diagrama", kind: "checkbox" },
              { label: "Chassi", kind: "checkbox" },
              { label: "Neurovisor", kind: "checkbox" },
              { label: "Sistemas", kind: "checkbox" },
            ]
          : [
              { label: "Blueprint", kind: "checkbox" },
              { label: "Chassis", kind: "checkbox" },
              { label: "Neuroptics", kind: "checkbox" },
              { label: "Systems", kind: "checkbox" },
            ]
        : template === "incarnon"
          ? [
              {
                label: isPt ? "Adaptador Incarnon (Circuito)" : "Incarnon Adapter (Circuit)",
                kind: "checkbox",
              },
              { label: "Pathos Clamps", kind: "counter", target: 20 },
            ]
          : [];

    const created = addWishlistGoal({
      title: trimmed,
      sourceNote: sourceNote.trim() || undefined,
      pinned: activeGoals.length < 3,
      subItems: templateSubItems,
    });

    if (created) {
      setTitle("");
      setSourceNote("");
      setShowForm(false);
      toast.success(
        isPt
          ? `Meta "${created.title}" criada!`
          : `Goal "${created.title}" added!`,
      );
    }
  };

  return (
    <SectionCard
      id="section-farm-wishlist"
      title={copy.sections.farmWishlist}
      icon={<Target className="size-4" aria-hidden="true" />}
      badge={<SectionCountBadge count={activeGoals.length} />}
      actions={
        <Button
          type="button"
          variant={showForm ? "default" : "ghost"}
          size="xs"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">
            {isPt ? "Nova meta" : "New goal"}
          </span>
        </Button>
      }
      language={language}
      compact={compact}
      {...sectionProps}
    >
      {/* Create Goal Form */}
      {showForm && (
        <form
          onSubmit={handleAddGoal}
          className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-3"
        >
          <div className="grid grid-cols-1 gap-2 pr-1 pb-1 @xl/card:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isPt
                  ? "Ex: Protea Prime, Torid Incarnon..."
                  : "e.g. Protea Prime, Torid Incarnon..."
              }
              aria-label={isPt ? "Título da meta" : "Goal title"}
              className="h-8 rounded-lg border border-input bg-card/90 px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
            />
            <input
              type="text"
              value={sourceNote}
              onChange={(e) => setSourceNote(e.target.value)}
              placeholder={
                isPt
                  ? "Drop / origem (ex: Relíquia Axi P7)"
                  : "Drop / source note (e.g. Axi P7 Relic)"
              }
              aria-label={isPt ? "Nota de origem" : "Source note"}
              className="h-8 rounded-lg border border-input bg-card/90 px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  {
                    id: "primeFrame",
                    label: isPt ? "Prime (4 peças)" : "Prime (4 parts)",
                  },
                  {
                    id: "incarnon",
                    label: isPt ? "Incarnon (+20 Clamps)" : "Incarnon (+20 Clamps)",
                  },
                  {
                    id: "blank",
                    label: isPt ? "Em branco" : "Blank",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTemplate(opt.id)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors",
                    template === opt.id
                      ? "border-primary/50 bg-primary/15 text-primary"
                      : "border-border bg-card/60 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Button type="submit" size="xs">
              <Plus className="size-3.5" aria-hidden="true" />
              {isPt ? "Adicionar" : "Add"}
            </Button>
          </div>
        </form>
      )}

      {/* Active / Archived Switcher */}
      {archivedGoals.length > 0 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={cn(
              "cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium",
              !showArchived
                ? "border-primary/50 bg-primary/15 text-primary"
                : "border-border bg-muted/40 text-muted-foreground",
            )}
          >
            {isPt ? `Ativas (${activeGoals.length})` : `Active (${activeGoals.length})`}
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={cn(
              "cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium",
              showArchived
                ? "border-primary/50 bg-primary/15 text-primary"
                : "border-border bg-muted/40 text-muted-foreground",
            )}
          >
            {isPt
              ? `Arquivadas (${archivedGoals.length})`
              : `Archived (${archivedGoals.length})`}
          </button>
        </div>
      )}

      {/* Goals List */}
      {displayedGoals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">
            {showArchived
              ? isPt
                ? "Nenhuma meta arquivada"
                : "No archived goals"
              : isPt
                ? "Sem metas de farm ativas"
                : "No active farm goals"}
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            {isPt
              ? "Acompanhe 3–5 objetivos ativos (Primes, Incarnons, recursos) com peças e contadores sem sair da segunda tela."
              : "Track 3–5 active farm goals (Primes, Incarnons, resources) with part checkboxes and counters."}
          </p>
          {!showArchived && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setShowForm(true)}
            >
              <Plus className="size-3.5" />
              {isPt ? "Criar primeira meta" : "Add first goal"}
            </Button>
          )}
        </div>
      ) : (
        <ScrollArea
          className={cn(displayedGoals.length > 3 && "max-h-[420px] pr-2")}
        >
          <div className="grid grid-cols-1 gap-2 pr-1 pb-1 @xl/card:grid-cols-2">
            {displayedGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                compact={compact}
                language={language}
                onTogglePinned={() => toggleWishlistPinned(goal.id)}
                onToggleArchived={() => toggleWishlistArchived(goal.id)}
                onRemoveGoal={() => removeWishlistGoal(goal.id)}
                onToggleSubItem={(subId) =>
                  toggleWishlistSubItem(goal.id, subId)
                }
                onIncrementSubItem={(subId) =>
                  incrementWishlistSubItem(goal.id, subId)
                }
                onDecrementSubItem={(subId) =>
                  decrementWishlistSubItem(goal.id, subId)
                }
                onAddSubItem={(label, kind, target) =>
                  addWishlistSubItem(goal.id, { label, kind, target })
                }
                onRemoveSubItem={(subId) =>
                  removeWishlistSubItem(goal.id, subId)
                }
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </SectionCard>
  );
}
