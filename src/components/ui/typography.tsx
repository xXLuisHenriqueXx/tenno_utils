import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const typographyVariants = cva("", {
  variants: {
    variant: {
      p: "text-sm text-muted-foreground leading-relaxed",
      xs: "text-xs text-muted-foreground leading-normal",
      h1: "text-2xl sm:text-3xl font-bold tracking-tight text-foreground",
      h2: "text-lg sm:text-xl font-semibold tracking-tight text-foreground",
      h3: "text-base font-semibold tracking-tight text-foreground",
      h4: "text-sm font-semibold text-foreground",
      h5: "text-sm font-medium text-foreground",
    },
  },
  defaultVariants: {
    variant: "p",
  },
});

type HeadingOrParagraphTag = "h1" | "h2" | "h3" | "h4" | "h5" | "p" | "span";

const DEFAULT_TAG_BY_VARIANT: Record<
  NonNullable<VariantProps<typeof typographyVariants>["variant"]>,
  HeadingOrParagraphTag
> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  p: "p",
  xs: "p",
};

interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: HeadingOrParagraphTag;
}

function Typography({
  variant = "p",
  as,
  className,
  ...props
}: TypographyProps) {
  const Tag = as ?? DEFAULT_TAG_BY_VARIANT[variant ?? "p"];
  return (
    <Tag
      className={cn(typographyVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Typography, typographyVariants };
