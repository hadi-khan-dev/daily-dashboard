import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[180px] w-full rounded-sm border border-[var(--border)] bg-[var(--parchment)]/60 px-3 py-3 text-sm leading-relaxed text-[var(--charcoal)] transition-all duration-200 resize-none",
      "placeholder:text-[var(--stone)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--forest)]/40",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
