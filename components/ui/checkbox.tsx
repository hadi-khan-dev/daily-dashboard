"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-[17px] w-[17px] shrink-0 rounded-sm border border-[var(--mahogany)]/25 bg-[var(--parchment)] transition-all duration-200",
      "hover:border-[var(--forest)]/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--forest)]/50",
      "data-[state=checked]:border-[var(--forest)] data-[state=checked]:bg-[var(--forest)] data-[state=checked]:text-[var(--parchment)]",
      "active:scale-95",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center">
      <Check className="h-3 w-3 stroke-[2.5]" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
