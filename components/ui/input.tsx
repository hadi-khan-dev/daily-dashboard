import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-sm border border-[var(--border)] bg-[var(--parchment)]/80 px-3 text-sm text-[var(--charcoal)] transition-all duration-200",
        "placeholder:text-[var(--stone)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--forest)]/40 focus-visible:border-[var(--forest)]/30",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
