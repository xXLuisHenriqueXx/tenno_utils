import { Toaster as SonnerToaster } from "sonner";
import type { ToasterProps } from "sonner";

function Toaster({ ...props }: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-border bg-popover text-popover-foreground shadow-lg",
          description: "text-muted-foreground text-xs",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
