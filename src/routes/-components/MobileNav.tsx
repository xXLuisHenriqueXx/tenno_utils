import { BookOpen, CheckSquare, Flame, Radio } from "lucide-react";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { DashboardView } from "@/stores/preferences.store";

interface MobileNavProps {
  language: SupportedLanguage;
  activeView: DashboardView;
  onSelectView: (view: DashboardView) => void;
  onOpenCheatSheet: () => void;
}

export function MobileNav({
  language,
  activeView,
  onSelectView,
  onOpenCheatSheet,
}: MobileNavProps) {
  const copy = getUiCopy(language);

  const items: Array<{
    id: DashboardView;
    label: string;
    icon: typeof Radio;
  }> = [
    { id: "live", label: copy.nav.live, icon: Radio },
    { id: "endgame", label: copy.nav.endgame, icon: Flame },
    { id: "progress", label: copy.nav.progress, icon: CheckSquare },
  ];

  return (
    <nav
      aria-label={language === "pt" ? "Navegação rápida" : "Quick navigation"}
      className="glass-surface fixed inset-x-0 bottom-0 z-40 border-t border-border md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {items.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelectView(id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[54px] w-full cursor-pointer flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors duration-150",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={onOpenCheatSheet}
            className="flex min-h-[54px] w-full cursor-pointer flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <BookOpen className="size-4 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate">Cheat Sheet</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
