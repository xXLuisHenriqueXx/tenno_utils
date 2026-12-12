import { Outlet, createRootRoute } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useApplyThemeAndLanguage } from "@/hooks/usePreferences";
import { appQueryClient } from "@/lib/api";
import "../styles.css";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  useApplyThemeAndLanguage();

  return (
    <QueryClientProvider client={appQueryClient}>
      <TooltipProvider>
        <Outlet />
        <Toaster />
        {import.meta.env.DEV && <TanStackDevtools />}
      </TooltipProvider>
    </QueryClientProvider>
  );
}
