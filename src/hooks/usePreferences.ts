import { useEffect } from "react";
import { usePreferencesStore } from "@/stores/preferences.store";
import type { ThemePreset } from "@/stores/preferences.store";

const DARK_THEME_COLOR_BY_PRESET: Record<ThemePreset, string> = {
  vitruvian: "#12100d",
  stalker: "#141010",
  corpus: "#0f1520",
};

export function usePreferences() {
  return usePreferencesStore();
}

export function useApplyThemeAndLanguage() {
  const theme = usePreferencesStore((state) => state.theme);
  const themePreset = usePreferencesStore((state) => state.themePreset);
  const language = usePreferencesStore((state) => state.language);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.dataset.themePreset = themePreset;
    root.lang = language === "pt" ? "pt-BR" : "en";

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        "content",
        theme === "dark" ? DARK_THEME_COLOR_BY_PRESET[themePreset] : "#f4f3ef",
      );
    }
  }, [theme, themePreset, language]);
}
