import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";

interface FooterProps {
  language: SupportedLanguage;
}

export function Footer({ language }: FooterProps) {
  const copy = getUiCopy(language);

  return (
    <footer className="mt-8 border-t border-border/80 pt-6 pb-20 text-center text-xs text-muted-foreground md:pb-8">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-2 px-4">
        <p>
          {copy.footer.dataBy}{" "}
          <a
            href="https://docs.warframestat.us/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            WarframeStat.us API
          </a>{" "}
          ·{" "}
          <a
            href="https://github.com/xXLuisHenriqueXx/tenno_utils"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            GitHub
          </a>
        </p>
        <p className="max-w-2xl text-[11px] leading-relaxed text-muted-foreground/80">
          {copy.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
