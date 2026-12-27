import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
  Download,
  GripVertical,
  Pin,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Star,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  POLL_INTERVAL_OPTIONS,
  usePreferencesStore,
} from "@/stores/preferences.store";
import type {
  DensityMode,
  SectionId,
  ThemeMode,
  ThemePreset,
} from "@/stores/preferences.store";
import { useTennoProfileStore } from "@/stores/tennoProfile.store";
import { FISSURE_MISSION_TYPES } from "@/utils/fissureFilters";
import type { FissureDifficulty } from "@/utils/fissureFilters";
import {
  MAX_MASTERY_RANK,
  formatMasteryRank,
  getMasteryRankDailyCaps,
} from "@/utils/masteryRank";
import { playAlertChime } from "@/utils/soundAlert";
import {
  exportUnifiedBackupJson,
  importUnifiedBackupJson,
} from "@/utils/unifiedBackup";

const WATCHLIST_SUGGESTIONS = [
  "Orokin Catalyst",
  "Orokin Reactor",
  "Forma",
  "Primed",
  "Fieldron",
  "Mutagen Mass",
  "Detonite Injector",
  "Riven",
] as const;

const THEME_PRESET_OPTIONS: Array<{
  id: ThemePreset;
  name: string;
  descPt: string;
  descEn: string;
  swatchBg: string;
  swatchAccent: string;
}> = [
  {
    id: "vitruvian",
    name: "Vitruvian",
    descPt: "Preto profundo + dourado suave",
    descEn: "Deep black + soft gold",
    swatchBg: "#12100d",
    swatchAccent: "#d4af37",
  },
  {
    id: "stalker",
    name: "Stalker",
    descPt: "Carvão + vermelho escuro",
    descEn: "Charcoal + deep crimson",
    swatchBg: "#141010",
    swatchAccent: "#c93b3b",
  },
  {
    id: "corpus",
    name: "Corpus",
    descPt: "Azul-ardósia + ciano",
    descEn: "Dark slate blue + cyan",
    swatchBg: "#0f1520",
    swatchAccent: "#38bdf8",
  },
];

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsSheet({ open, onOpenChange }: SettingsSheetProps) {
  const prefs = usePreferencesStore();
  const masteryRank = useTennoProfileStore((s) => s.masteryRank);
  const setMasteryRank = useTennoProfileStore((s) => s.setMasteryRank);
  const mrCaps = getMasteryRankDailyCaps(masteryRank);
  const copy = getUiCopy(prefs.language);
  const isPt = prefs.language === "pt";
  const locale = isPt ? "pt-BR" : "en-US";

  const [newFav, setNewFav] = useState("");
  const [draggedId, setDraggedId] = useState<SectionId | null>(null);
  const [dragOverId, setDragOverId] = useState<SectionId | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notificationsSupported =
    typeof window !== "undefined" && "Notification" in window;
  const notificationPermission = notificationsSupported
    ? Notification.permission
    : "denied";

  const handleToggleNotifications = async (checked: boolean) => {
    if (!checked) {
      prefs.setNotificationsEnabled(false);
      return;
    }

    if (!notificationsSupported) {
      toast.error(
        isPt
          ? "Este navegador não suporta notificações."
          : "This browser does not support notifications.",
      );
      return;
    }

    if (Notification.permission === "granted") {
      prefs.setNotificationsEnabled(true);
      toast.success(
        isPt ? "Notificações ativadas." : "Notifications enabled.",
      );
      return;
    }

    if (Notification.permission === "denied") {
      toast.error(
        isPt
          ? "Permissão bloqueada no navegador. Libere nas configurações do site."
          : "Permission blocked in browser settings.",
      );
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      prefs.setNotificationsEnabled(true);
      toast.success(
        isPt ? "Notificações ativadas!" : "Notifications enabled!",
      );
    } else {
      prefs.setNotificationsEnabled(false);
      toast.info(
        isPt ? "Permissão não concedida." : "Notification permission declined.",
      );
    }
  };

  const handleExport = () => {
    const json = exportUnifiedBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tenno-utils-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success(
      isPt
        ? "Backup unificado exportado em JSON."
        : "Unified backup exported as JSON.",
    );
  };

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importUnifiedBackupJson(text);
      if (result.ok) {
        toast.success(
          isPt
            ? "Backup importado com sucesso!"
            : "Backup imported successfully!",
        );
      } else {
        toast.error(
          isPt
            ? `Arquivo inválido: ${result.error}`
            : `Invalid file: ${result.error}`,
        );
      }
    } finally {
      event.target.value = "";
    }
  };

  const handleAddFavorite = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFav.trim();
    if (!trimmed) return;
    prefs.addFavorite(trimmed);
    setNewFav("");
    toast.success(
      isPt
        ? `"${trimmed}" adicionado aos favoritos.`
        : `Added "${trimmed}" to watchlist.`,
    );
  };

  const handleReset = () => {
    prefs.resetPreferences();
    toast.info(
      isPt ? "Preferências restauradas para o padrão." : "Reset to defaults.",
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Settings2 className="size-4 text-primary" aria-hidden="true" />
            {copy.settings}
          </SheetTitle>
          <SheetDescription>
            {isPt
              ? "Personalize seções, aparência, atualização e alertas."
              : "Customize sections, appearance, polling, and watchlist alerts."}
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="general" className="flex min-h-0 flex-1 flex-col">
          <div className="px-5 pt-3">
            <TabsList>
              <TabsTrigger value="general">
                {isPt ? "Geral" : "General"}
              </TabsTrigger>
              <TabsTrigger value="sections">
                {isPt ? "Seções" : "Sections"}
              </TabsTrigger>
              <TabsTrigger value="watchlist">
                {copy.favorites}
                {prefs.favorites.length > 0 && (
                  <span className="text-[11px] opacity-75 tabular-nums">
                    ({prefs.favorites.length})
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="min-h-0 flex-1 px-5 py-4">
            {/* General Tab */}
            <TabsContent value="general" className="space-y-5">
              {/* Tenno Profile — Mastery Rank & Daily Caps */}
              <div className="space-y-2.5 rounded-xl border border-gold/30 bg-gold/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-gold">
                    {isPt ? "Perfil Tenno (Mastery Rank)" : "Tenno Profile (Mastery Rank)"}
                  </label>
                  <Badge variant="gold" className="font-mono text-xs">
                    {mrCaps.label}
                  </Badge>
                </div>

                <Select<string>
                  value={String(masteryRank)}
                  onValueChange={(val) => {
                    if (val !== null) setMasteryRank(Number(val));
                  }}
                >
                  <SelectTrigger aria-label="Mastery Rank">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from(
                      { length: MAX_MASTERY_RANK + 1 },
                      (_, idx) => idx,
                    ).map((mr) => (
                      <SelectItem key={mr} value={String(mr)}>
                        {formatMasteryRank(mr)}
                        {mr > 30
                          ? ` (${isPt ? "Lendário" : "Legendary"} ${mr - 30})`
                          : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
                  <div className="rounded-lg border border-border/70 bg-card/70 p-1.5">
                    <p className="text-[10px] text-muted-foreground">Standing</p>
                    <p className="font-mono text-xs font-semibold text-foreground tabular-nums">
                      {mrCaps.standingCap.toLocaleString(locale)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-card/70 p-1.5">
                    <p className="text-[10px] text-muted-foreground">
                      {isPt ? "Foco" : "Focus"}
                    </p>
                    <p className="font-mono text-xs font-semibold text-foreground tabular-nums">
                      {mrCaps.focusCap.toLocaleString(locale)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-card/70 p-1.5">
                    <p className="text-[10px] text-muted-foreground">Trades</p>
                    <p className="font-mono text-xs font-semibold text-foreground tabular-nums">
                      {mrCaps.tradesCap}
                    </p>
                  </div>
                </div>
              </div>

              {/* Theme */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Tema" : "Theme"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["dark", "light"] as ThemeMode[]).map((mode) => (
                    <Button
                      key={mode}
                      type="button"
                      variant={prefs.theme === mode ? "default" : "outline"}
                      onClick={() => prefs.setTheme(mode)}
                      className="min-h-[40px]"
                    >
                      {mode === "dark"
                        ? isPt
                          ? "Escuro (Orokin)"
                          : "Dark (Orokin)"
                        : isPt
                          ? "Claro"
                          : "Light"}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Theme Preset (Warframe Palettes) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Paleta Warframe" : "Warframe Theme Preset"}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {THEME_PRESET_OPTIONS.map((preset) => {
                    const active = prefs.themePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => prefs.setThemePreset(preset.id)}
                        aria-pressed={active}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                          active
                            ? "border-primary bg-primary/12"
                            : "border-border bg-surface-elevated/50 hover:bg-surface-elevated",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            {preset.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {isPt ? preset.descPt : preset.descEn}
                          </p>
                        </div>
                        <span className="flex shrink-0 items-center gap-1">
                          <span
                            className="size-4 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.swatchBg }}
                            aria-hidden="true"
                          />
                          <span
                            className="size-4 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.swatchAccent }}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Idioma (UI e API)" : "Language (UI & API)"}
                </label>
                <Select<SupportedLanguage>
                  value={prefs.language}
                  onValueChange={(value) => {
                    if (value) prefs.setLanguage(value);
                  }}
                >
                  <SelectTrigger aria-label={isPt ? "Idioma" : "Language"}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pt">Português (BR)</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Density */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Densidade (Segunda Tela)" : "Density (Second Screen)"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["comfortable", "compact"] as DensityMode[]).map((mode) => (
                    <Button
                      key={mode}
                      type="button"
                      variant={prefs.density === mode ? "default" : "outline"}
                      onClick={() => prefs.setDensity(mode)}
                      className="min-h-[40px]"
                    >
                      {mode === "comfortable"
                        ? isPt
                          ? "Confortável"
                          : "Comfortable"
                        : isPt
                          ? "Compacto"
                          : "Compact"}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Poll interval */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Intervalo de atualização" : "Auto-refresh interval"}
                </label>
                <Select<string>
                  value={String(prefs.pollIntervalMs)}
                  onValueChange={(value) => {
                    if (value !== null) prefs.setPollIntervalMs(Number(value));
                  }}
                >
                  <SelectTrigger
                    aria-label={
                      isPt ? "Intervalo de atualização" : "Refresh interval"
                    }
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POLL_INTERVAL_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {isPt ? opt.labelPt : opt.labelEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Export / Import */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Backup Unificado (JSON)" : "Unified Backup (JSON)"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {isPt
                    ? "Inclui Perfil MR, Wishlist, Helminth, Armas, Forja, Adversário, Trade, Checklists e Layout (compatível com backups antigos)."
                    : "Includes MR Profile, Wishlist, Helminth, Weapons, Foundry, Adversary, Trade, Checklists & Layout (backwards compatible)."}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="size-4" />
                    {isPt ? "Exportar JSON" : "Export JSON"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="size-4" />
                    {isPt ? "Importar JSON" : "Import JSON"}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => void handleImportFile(e)}
                    className="hidden"
                  />
                </div>
              </div>
            </TabsContent>

            {/* Sections Tab */}
            <TabsContent value="sections" className="space-y-3">
              <p className="text-xs text-muted-foreground">
                {isPt
                  ? "Arraste ou use as setas para reordenar. Alterne visibilidade e estado inicial."
                  : "Drag or use arrows to reorder. Toggle visibility and expanded state."}
              </p>

              <ul className="flex flex-col gap-2">
                {prefs.sectionOrder.map((sectionId, index) => {
                  const isVisible = !prefs.hiddenSections.includes(sectionId);
                  const isCollapsed =
                    prefs.collapsedSections.includes(sectionId);
                  const isPinned = prefs.pinnedSections.includes(sectionId);
                  const label = copy.sections[sectionId];

                  return (
                    <li
                      key={sectionId}
                      draggable
                      onDragStart={() => setDraggedId(sectionId)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverId(sectionId);
                      }}
                      onDragLeave={() => setDragOverId(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedId && draggedId !== sectionId) {
                          prefs.reorderSections(draggedId, sectionId);
                        }
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border border-border bg-surface-elevated/60 px-2.5 py-2 transition-colors",
                        dragOverId === sectionId &&
                          "border-primary bg-primary/10",
                        !isVisible && "opacity-60",
                      )}
                    >
                      <GripVertical
                        className="size-4 shrink-0 cursor-grab text-muted-foreground"
                        aria-hidden="true"
                      />

                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                        {label}
                      </span>

                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => prefs.toggleSectionPinned(sectionId)}
                          aria-pressed={isPinned}
                          aria-label={
                            isPinned
                              ? isPt
                                ? `Desafixar ${label} do Modo Gameplay`
                                : `Unpin ${label} from Gameplay Mode`
                              : isPt
                                ? `Fixar ${label} no Modo Gameplay`
                                : `Pin ${label} to Gameplay Mode`
                          }
                          title={
                            isPinned
                              ? isPt
                                ? "Fixado no Modo Gameplay"
                                : "Pinned to Gameplay Mode"
                              : isPt
                                ? "Fixar no Modo Gameplay"
                                : "Pin to Gameplay Mode"
                          }
                        >
                          <Pin
                            className={cn(
                              "size-3.5",
                              isPinned
                                ? "fill-current text-gold"
                                : "text-muted-foreground",
                            )}
                          />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={index === 0}
                          onClick={() => prefs.moveSection(sectionId, "up")}
                          aria-label={
                            isPt ? `Subir ${label}` : `Move ${label} up`
                          }
                        >
                          <ArrowUp className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={index === prefs.sectionOrder.length - 1}
                          onClick={() => prefs.moveSection(sectionId, "down")}
                          aria-label={
                            isPt ? `Descer ${label}` : `Move ${label} down`
                          }
                        >
                          <ArrowDown className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            prefs.toggleSectionCollapsed(sectionId)
                          }
                          aria-label={
                            isCollapsed
                              ? `${copy.expand}: ${label}`
                              : `${copy.collapse}: ${label}`
                          }
                          title={isCollapsed ? copy.expand : copy.collapse}
                        >
                          {isCollapsed ? (
                            <ChevronDown className="size-3.5 text-muted-foreground" />
                          ) : (
                            <ChevronUp className="size-3.5 text-primary" />
                          )}
                        </Button>
                        <Switch
                          checked={isVisible}
                          onCheckedChange={() =>
                            prefs.toggleSectionVisibility(sectionId)
                          }
                          aria-label={
                            isPt
                              ? `Exibir seção ${label}`
                              : `Show ${label} section`
                          }
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </TabsContent>

            {/* Watchlist Tab */}
            <TabsContent value="watchlist" className="space-y-4">
              <p className="text-xs text-muted-foreground">
                {isPt
                  ? "Adicione palavras-chave (ex.: Orokin Catalyst, Primed, Forma) para destacar e receber alertas quando surgirem em Baro, Invasões, Alertas ou Steel Path."
                  : "Add keywords (e.g. Orokin Catalyst, Primed, Forma) to highlight and get alerted when they appear in Baro, Invasions, Alerts, or Steel Path."}
              </p>

              <form onSubmit={handleAddFavorite} className="flex gap-2">
                <input
                  type="text"
                  value={newFav}
                  onChange={(e) => setNewFav(e.target.value)}
                  placeholder={
                    isPt ? "Nome do item..." : "Item keyword..."
                  }
                  aria-label={isPt ? "Adicionar item favorito" : "Add watched item"}
                  className="h-9 flex-1 rounded-lg border border-input bg-card/80 px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                <Button type="submit" size="default">
                  <Plus className="size-4" />
                  {isPt ? "Adicionar" : "Add"}
                </Button>
              </form>

              {prefs.favorites.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {prefs.favorites.map((item) => (
                    <Badge key={item} variant="gold" className="gap-1 pr-1">
                      <Star className="size-3 fill-current" aria-hidden="true" />
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => prefs.removeFavorite(item)}
                        aria-label={`${copy.unpinFavorite}: ${item}`}
                        className="ml-0.5 inline-flex size-4 cursor-pointer items-center justify-center rounded-full hover:bg-black/20"
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {isPt ? "Sugestões rápidas" : "Quick suggestions"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {WATCHLIST_SUGGESTIONS.map((suggestion) => {
                    const added = prefs.favorites.some(
                      (f) => f.toLowerCase() === suggestion.toLowerCase(),
                    );
                    return (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => prefs.toggleFavorite(suggestion)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors",
                          added
                            ? "border-gold/40 bg-gold/15 text-gold"
                            : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Plus className="size-3" />
                        {suggestion}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Sound Chime Toggle + Test */}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-elevated/60 p-3">
                <div className="space-y-0.5">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    {prefs.soundMuted ? (
                      <VolumeX
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    ) : (
                      <Volume2
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    {isPt ? "Som discreto de alertas" : "Subtle alert chime"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isPt
                      ? "Toca um bip suave via Web Audio API ao disparar regras."
                      : "Plays a soft synthesized Web Audio chime when alerts fire."}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="mt-1.5"
                    onClick={() => playAlertChime(false)}
                  >
                    {isPt ? "Testar som" : "Test chime"}
                  </Button>
                </div>
                <Switch
                  checked={!prefs.soundMuted}
                  onCheckedChange={(checked) => prefs.setSoundMuted(!checked)}
                  aria-label={
                    isPt ? "Ativar som de alertas" : "Enable alert chime"
                  }
                />
              </div>

              {/* Cetus Night Lead-Time Rule */}
              <div className="space-y-2 rounded-xl border border-border bg-surface-elevated/60 p-3">
                <p className="text-sm font-medium text-foreground">
                  {isPt ? "Aviso de Noite em Cetus" : "Cetus Night warning"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isPt
                    ? "Notifica automaticamente antes de escurecer nas Planícies de Eidolon."
                    : "Alerts you before Night begins in the Plains of Eidolon."}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 5, 10, 15].map((mins) => {
                    const active =
                      prefs.alertRules.cetusNightLeadMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => prefs.setCetusNightLeadMinutes(mins)}
                        aria-pressed={active}
                        className={cn(
                          "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                          active
                            ? "border-primary/50 bg-primary/15 text-primary"
                            : "border-border bg-card/60 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {mins === 0
                          ? isPt
                            ? "Desligado"
                            : "Off"
                          : `${mins} min`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Void Fissure Alert Rule */}
              <div className="space-y-2.5 rounded-xl border border-border bg-surface-elevated/60 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                      <Sparkles className="size-4 text-void" aria-hidden="true" />
                      {isPt
                        ? "Alerta de Fissura do Void"
                        : "Void Fissure alert rule"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isPt
                        ? "Avisa quando abrir uma fissura com os critérios escolhidos."
                        : "Alerts when a fissure matching your criteria opens."}
                    </p>
                  </div>
                  <Switch
                    checked={prefs.alertRules.fissureAlert.enabled}
                    onCheckedChange={(enabled) =>
                      prefs.updateFissureAlertRule({ enabled })
                    }
                    aria-label={
                      isPt
                        ? "Ativar alerta de fissura"
                        : "Enable fissure alert rule"
                    }
                  />
                </div>

                {prefs.alertRules.fissureAlert.enabled && (
                  <div className="space-y-2 border-t border-border/60 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(["all", "normal", "steelPath"] as FissureDifficulty[]).map(
                        (diff) => {
                          const active =
                            prefs.alertRules.fissureAlert.difficulty === diff;
                          const label =
                            diff === "all"
                              ? copy.fissures.all
                              : diff === "normal"
                                ? copy.fissures.normal
                                : copy.fissures.steelPath;
                          return (
                            <button
                              key={diff}
                              type="button"
                              onClick={() =>
                                prefs.updateFissureAlertRule({
                                  difficulty: diff,
                                })
                              }
                              className={cn(
                                "cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                active
                                  ? "border-primary/50 bg-primary/15 text-primary"
                                  : "border-border bg-card/60 text-muted-foreground",
                              )}
                            >
                              {label}
                            </button>
                          );
                        },
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          prefs.updateFissureAlertRule({
                            omniaOnly: !prefs.alertRules.fissureAlert.omniaOnly,
                          })
                        }
                        className={cn(
                          "cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          prefs.alertRules.fissureAlert.omniaOnly
                            ? "border-void/55 bg-void/18 text-void"
                            : "border-border bg-card/60 text-muted-foreground",
                        )}
                      >
                        Omnia
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {FISSURE_MISSION_TYPES.slice(0, 6).map((mission) => {
                        const selected =
                          prefs.alertRules.fissureAlert.missionTypes.includes(
                            mission,
                          );
                        return (
                          <button
                            key={mission}
                            type="button"
                            onClick={() => {
                              const current =
                                prefs.alertRules.fissureAlert.missionTypes;
                              prefs.updateFissureAlertRule({
                                missionTypes: selected
                                  ? current.filter((m) => m !== mission)
                                  : [...current, mission],
                              });
                            }}
                            className={cn(
                              "cursor-pointer rounded-md border px-2 py-0.5 text-[11px]",
                              selected
                                ? "border-primary/50 bg-primary/15 text-primary"
                                : "border-border/70 bg-card/50 text-muted-foreground",
                            )}
                          >
                            {mission}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Browser Notification opt-in */}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-elevated/60 p-3">
                <div className="space-y-0.5">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    {prefs.notificationsEnabled ? (
                      <Bell className="size-4 text-primary" aria-hidden="true" />
                    ) : (
                      <BellOff
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    {isPt
                      ? "Notificações do navegador"
                      : "Browser notifications"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {!notificationsSupported
                      ? isPt
                        ? "Não suportado neste navegador."
                        : "Not supported in this browser."
                      : notificationPermission === "denied"
                        ? isPt
                          ? "Bloqueado nas permissões do site."
                          : "Blocked in site permissions."
                        : isPt
                          ? "Avisa opcionalmente quando um item favorito aparecer."
                          : "Opt-in alert when a watched item becomes active."}
                  </p>
                </div>
                <Switch
                  checked={
                    prefs.notificationsEnabled &&
                    notificationPermission === "granted"
                  }
                  disabled={!notificationsSupported}
                  onCheckedChange={(checked) =>
                    void handleToggleNotifications(checked)
                  }
                  aria-label={
                    isPt
                      ? "Ativar notificações do navegador"
                      : "Enable browser notifications"
                  }
                />
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <SheetFooter>
          <Button variant="destructive" size="sm" onClick={handleReset}>
            <RotateCcw className="size-3.5" />
            {isPt ? "Restaurar padrão" : "Reset defaults"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default SettingsSheet;
