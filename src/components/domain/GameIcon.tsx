import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const SIZE_MAP = {
  xs: { px: 16, box: "size-4", icon: "size-3.5" },
  sm: { px: 20, box: "size-5", icon: "size-4" },
  md: { px: 24, box: "size-6", icon: "size-4" },
  lg: { px: 32, box: "size-8", icon: "size-5" },
  xl: { px: 40, box: "size-10", icon: "size-6" },
} as const;

export type GameIconSize = keyof typeof SIZE_MAP;

interface GameIconProps {
  src?: string;
  alt: string;
  size?: GameIconSize;
  fallbackIcon?: LucideIcon;
  tintClassName?: string;
  className?: string;
}

function isSvgSource(src: string): boolean {
  return src.startsWith("data:image/svg+xml") || /\.svg(\?.*)?$/i.test(src);
}

function isRemoteSource(src: string): boolean {
  return /^https?:\/\//i.test(src);
}

export function GameIcon({
  src,
  alt,
  size = "md",
  fallbackIcon: FallbackIcon = Sparkles,
  tintClassName,
  className,
}: GameIconProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(() =>
    src && isRemoteSource(src) ? "loading" : "loaded",
  );
  const [prevSrc, setPrevSrc] = useState(src);

  if (prevSrc !== src) {
    setPrevSrc(src);
    setStatus(src && isRemoteSource(src) ? "loading" : "loaded");
  }

  const dims = SIZE_MAP[size];

  const decorative = alt === "";

  if (!src || status === "error") {
    return (
      <span
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : alt}
        aria-hidden={decorative ? true : undefined}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-muted/60 text-muted-foreground",
          dims.box,
          className,
        )}
      >
        <FallbackIcon className={dims.icon} aria-hidden="true" />
      </span>
    );
  }

  // Monochromatic local SVGs can optionally be tinted cleanly with CSS mask
  if (tintClassName && isSvgSource(src) && !isRemoteSource(src)) {
    return (
      <span
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : alt}
        aria-hidden={decorative ? true : undefined}
        className={cn("inline-block shrink-0", dims.box, tintClassName, className)}
        style={{
          maskImage: `url("${src}")`,
          WebkitMaskImage: `url("${src}")`,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
          maskSize: "contain",
          WebkitMaskSize: "contain",
        }}
      />
    );
  }

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden",
        dims.box,
        className,
      )}
    >
      {status === "loading" && (
        <Skeleton className="absolute inset-0 rounded-md" />
      )}
      <img
        src={src}
        alt={alt}
        width={dims.px}
        height={dims.px}
        loading="lazy"
        decoding="async"
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={cn(
          "size-full object-contain transition-opacity duration-200",
          status === "loading" ? "opacity-0" : "opacity-100",
        )}
      />
    </span>
  );
}
