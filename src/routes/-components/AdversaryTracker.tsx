import { useMemo, useState } from "react";
import {
  Check,
  Plus,
  RotateCcw,
  ShieldAlert,
  Skull,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SectionCard } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ANTIVIRUS_MODS, REQUIEM_MODS } from "@/data/adversaries";
import type { RequiemModId } from "@/data/adversaries";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  analyzeRequiemSlots,
  useSessionToolsStore,
} from "@/stores/sessionTools.store";
import type {
  AdversaryType,
  RequiemSlotEntry,
} from "@/stores/sessionTools.store";
import type { BaseSectionProps } from "./section.types";

type AdversaryTrackerProps = BaseSectionProps;

const REQUIEM_LABEL_MAP = new Map<RequiemModId, string>(
  REQUIEM_MODS.map((m) => [m.id, m.name]),
);

export function AdversaryTracker({
  language,
  compact,
  ...sectionProps
}: AdversaryTrackerProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const adversary = useSessionToolsStore((s) => s.adversary);
  const setAdversaryType = useSessionToolsStore((s) => s.setAdversaryType);
  const toggleKnownRequiem = useSessionToolsStore((s) => s.toggleKnownRequiem);
  const addRequiemAttempt = useSessionToolsStore((s) => s.addRequiemAttempt);
  const removeRequiemAttempt = useSessionToolsStore(
    (s) => s.removeRequiemAttempt,
  );
  const cycleAntivirusMod = useSessionToolsStore((s) => s.cycleAntivirusMod);
  const setDisinfectionPercent = useSessionToolsStore(
    (s) => s.setDisinfectionPercent,
  );
  const resetAdversary = useSessionToolsStore((s) => s.resetAdversary);

  const [draftSlots, setDraftSlots] = useState<
    [RequiemSlotEntry | null, RequiemSlotEntry | null, RequiemSlotEntry | null]
  >([null, null, null]);

  const slotAnalysis = useMemo(
    () => analyzeRequiemSlots(adversary.knownMods, adversary.attempts),
    [adversary.knownMods, adversary.attempts],
  );

  const handleSlotModChange = (slotIdx: 0 | 1 | 2, modValue: string) => {
    setDraftSlots((prev) => {
      const next: typeof prev = [...prev];
      if (!modValue) {
        next[slotIdx] = null;
      } else {
        const existingResult = prev[slotIdx]?.result ?? "wrong";
        next[slotIdx] = {
          mod: modValue as RequiemModId,
          result: existingResult,
        };
      }
      return next;
    });
  };

  const handleSlotResultToggle = (slotIdx: 0 | 1 | 2) => {
    setDraftSlots((prev) => {
      const entry = prev[slotIdx];
      if (!entry) return prev;
      const next: typeof prev = [...prev];
      next[slotIdx] = {
        ...entry,
        result: entry.result === "correct" ? "wrong" : "correct",
      };
      return next;
    });
  };

  const handleSaveAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftSlots[0] && !draftSlots[1] && !draftSlots[2]) return;
    addRequiemAttempt(draftSlots);
    setDraftSlots([null, null, null]);
  };

  const handleReset = () => {
    resetAdversary();
    setDraftSlots([null, null, null]);
    toast.info(
      isPt
        ? "Adversário resetado para nova caçada."
        : "Adversary reset for a new hunt.",
    );
  };

  const isCoda = adversary.type === "coda";

  return (
    <SectionCard
      id="section-adversary"
      title={copy.sections.adversary}
      icon={<Skull className="size-4" aria-hidden="true" />}
      actions={
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleReset}
          title={isPt ? "Resetar / Novo Adversário" : "Reset / New Adversary"}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">
            {isPt ? "Novo" : "Reset"}
          </span>
        </Button>
      }
      language={language}
      compact={compact}
      {...sectionProps}
    >
      {/* Adversary Type Selector */}
      <Tabs
        value={adversary.type}
        onValueChange={(val) => setAdversaryType(val as AdversaryType)}
      >
        <TabsList>
          <TabsTrigger value="lich">Kuva Lich</TabsTrigger>
          <TabsTrigger value="sister">Sister</TabsTrigger>
          <TabsTrigger value="coda">Coda</TabsTrigger>
        </TabsList>
      </Tabs>

      {isCoda ? (
        /* Technocyte Coda Mode */
        <div className="space-y-3">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              {isPt
                ? "Antivirus Mods (clique para alternar: Não testado → Descartado → Correto):"
                : "Antivirus Mods (click to cycle: Untested → Discarded → Correct):"}
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {ANTIVIRUS_MODS.map((mod) => {
                const isCorrect = adversary.correctAntivirus === mod.id;
                const isDiscarded = adversary.discardedAntivirus.includes(
                  mod.id,
                );
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => cycleAntivirusMod(mod.id)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                      isCorrect
                        ? "border-success/55 bg-success/15 text-success"
                        : isDiscarded
                          ? "border-danger/40 bg-danger/10 text-danger/80 line-through"
                          : "border-border bg-surface-elevated/55 text-foreground hover:border-primary/40",
                    )}
                  >
                    <span className="truncate">{mod.name}</span>
                    {isCorrect && <Check className="size-3 shrink-0" />}
                    {isDiscarded && <X className="size-3 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Disinfection Progress */}
          <div className="space-y-2 rounded-xl border border-border/80 bg-surface-elevated/50 p-2.5">
            <Progress value={adversary.disinfectionPercent}>
              <ProgressLabel>
                {isPt ? "Desinfecção" : "Disinfection"}
              </ProgressLabel>
              <ProgressValue />
            </Progress>
            <div className="flex flex-wrap items-center gap-1.5">
              {[-5, 5, 10, 25].map((delta) => (
                <Button
                  key={delta}
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() =>
                    setDisinfectionPercent(
                      adversary.disinfectionPercent + delta,
                    )
                  }
                >
                  {delta > 0 ? `+${delta}%` : `${delta}%`}
                </Button>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setDisinfectionPercent(100)}
                className="ml-auto text-success"
              >
                100%
              </Button>
            </div>
          </div>
        </div>
      ) : (
        /* Kuva Lich / Sister of Parvos Mode */
        <div className="space-y-3">
          {/* Discovered Requiem Mods (up to 3 + Oull) */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              {isPt
                ? `Requiem Mods descobertos (${adversary.knownMods.filter((m) => m !== "oull").length}/3):`
                : `Known Requiem Mods (${adversary.knownMods.filter((m) => m !== "oull").length}/3):`}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {REQUIEM_MODS.map((mod) => {
                const selected = adversary.knownMods.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => toggleKnownRequiem(mod.id)}
                    aria-pressed={selected}
                    className={cn(
                      "cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                      selected
                        ? mod.isWildcard
                          ? "border-gold/55 bg-gold/18 text-gold"
                          : "border-primary/55 bg-primary/15 text-primary"
                        : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {mod.name}
                    {mod.isWildcard ? " *" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slot 1 / 2 / 3 Deduction Overview */}
          <div className="grid grid-cols-3 gap-1.5">
            {slotAnalysis.map((slot) => (
              <div
                key={slot.slotIndex}
                className={cn(
                  "flex flex-col gap-1 rounded-xl border p-2",
                  slot.confirmedMod
                    ? "border-success/45 bg-success/10"
                    : slot.deducedMod
                      ? "border-gold/50 bg-gold/10"
                      : "border-border/80 bg-surface-elevated/50",
                )}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Slot {slot.slotIndex + 1}
                </span>

                {slot.confirmedMod ? (
                  <Badge variant="success" className="w-fit text-[11px]">
                    <Check className="size-3" />
                    {REQUIEM_LABEL_MAP.get(slot.confirmedMod)}
                  </Badge>
                ) : slot.deducedMod ? (
                  <Badge variant="gold" className="w-fit text-[11px]">
                    <ShieldAlert className="size-3" />
                    {REQUIEM_LABEL_MAP.get(slot.deducedMod)}?
                  </Badge>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {slot.candidateMods.length > 0 ? (
                      slot.candidateMods.map((mod) => (
                        <Badge
                          key={mod}
                          variant="outline"
                          className="px-1.5 py-0 text-[10px]"
                        >
                          {REQUIEM_LABEL_MAP.get(mod)}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-[11px] text-muted-foreground">—</span>
                    )}
                  </div>
                )}

                {slot.wrongMods.length > 0 && (
                  <p className="truncate text-[10px] text-danger/90">
                    ✕{" "}
                    {slot.wrongMods
                      .map((m) => REQUIEM_LABEL_MAP.get(m))
                      .join(", ")}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Log New Attempt */}
          <form
            onSubmit={handleSaveAttempt}
            className="space-y-2 rounded-xl border border-border/80 bg-card/60 p-2.5"
          >
            <p className="text-[11px] font-medium text-muted-foreground">
              {isPt ? "Registrar tentativa (clique no status para Certo/Errado):" : "Log attempt (click badge for Correct/Wrong):"}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {([0, 1, 2] as const).map((slotIdx) => {
                const entry = draftSlots[slotIdx];
                return (
                  <div key={slotIdx} className="flex flex-col gap-1">
                    <select
                      value={entry?.mod ?? ""}
                      onChange={(e) =>
                        handleSlotModChange(slotIdx, e.target.value)
                      }
                      aria-label={`Slot ${slotIdx + 1}`}
                      className="h-7 rounded-md border border-input bg-card px-1.5 text-xs text-foreground outline-none"
                    >
                      <option value="">Slot {slotIdx + 1}</option>
                      {REQUIEM_MODS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    {entry && (
                      <button
                        type="button"
                        onClick={() => handleSlotResultToggle(slotIdx)}
                        className={cn(
                          "cursor-pointer rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
                          entry.result === "correct"
                            ? "border-success/50 bg-success/15 text-success"
                            : "border-danger/50 bg-danger/15 text-danger",
                        )}
                      >
                        {entry.result === "correct"
                          ? isPt
                            ? "✓ Certo"
                            : "✓ Right"
                          : isPt
                            ? "✕ Errado"
                            : "✕ Wrong"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <Button
              type="submit"
              size="xs"
              disabled={!draftSlots[0] && !draftSlots[1] && !draftSlots[2]}
            >
              <Plus className="size-3" />
              {isPt ? "Salvar tentativa" : "Save attempt"}
            </Button>
          </form>

          {/* Attempt History */}
          {adversary.attempts.length > 0 && (
            <ul className="flex flex-col gap-1">
              {adversary.attempts.map((attempt, idx) => (
                <li
                  key={attempt.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-surface-elevated/40 px-2 py-1 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      #{adversary.attempts.length - idx}
                    </span>
                    {attempt.slots.map((slot, sIdx) =>
                      slot ? (
                        <Badge
                          key={sIdx}
                          variant={
                            slot.result === "correct" ? "success" : "danger"
                          }
                          className="px-1.5 py-0 text-[10px]"
                        >
                          {sIdx + 1}:{REQUIEM_LABEL_MAP.get(slot.mod)}
                        </Badge>
                      ) : null,
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRequiemAttempt(attempt.id)}
                    aria-label={isPt ? "Remover tentativa" : "Remove attempt"}
                    className="cursor-pointer text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </SectionCard>
  );
}
