import {
  CheckSquare,
  Compass,
  Crosshair,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";

interface MobileNavProps {
  language: SupportedLanguage;
}

export function MobileNav({ language }: MobileNavProps) {
  const copy = getUiCopy(language);

  const links = [
    { href: "#top", label: copy.nav.overview, icon: LayoutGrid },
    { href: "#section-cycles", label: copy.nav.world, icon: Compass },
    { href: "#section-fissures", label: copy.nav.fissures, icon: Sparkles },
    { href: "#section-sortie", label: copy.nav.missions, icon: Crosshair },
    {
      href: "#section-weekly-activities",
      label: copy.nav.weekly,
      icon: CheckSquare,
    },
  ];

  return (
    <nav
      aria-label={language === "pt" ? "Navegação rápida" : "Quick navigation"}
      className="glass-surface fixed inset-x-0 bottom-0 z-40 border-t border-border md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
