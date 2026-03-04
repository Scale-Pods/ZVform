import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "./utils";

export interface ToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed?: boolean;
  onChange?: (value: boolean) => void;
}

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ pressed = false, onChange, className, ...props }, ref) => {
    return (
      <button
        type="button"
        ref={ref}
        aria-pressed={pressed}
        onClick={() => onChange?.(!pressed)}
        className={cn(
          "relative inline-flex h-7 w-11 items-center rounded-full border border-slate-600/70 bg-slate-900/60 px-0.5 shadow-inner shadow-slate-950/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
          pressed && "border-sky-400/90 bg-sky-500/35",
          className
        )}
        {...props}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className={cn(
            "inline-block h-5 w-5 rounded-full bg-slate-200 shadow-md shadow-slate-900/80",
            pressed && "bg-slate-950"
          )}
        />
      </button>
    );
  }
);

Toggle.displayName = "Toggle";

