import { useEffect } from "react";
import { usePreferencesStore } from "@/stores/preferences.store";

export function usePreferences() {
  return usePreferencesStore();
}

export function useApplyThemeAndLanguage() {
  const theme = usePreferencesStore((state) => state.theme);
  const language = usePreferencesStore((state) => state.language);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    root.lang = language === "pt" ? "pt-BR" : "en";

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#11161f" : "#f4f3ef");
    }
  }, [theme, language]);
}
