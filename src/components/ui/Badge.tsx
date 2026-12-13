"use client";

import { HTMLAttributes, forwardRef } from "react";

type BadgeVariant = "default" | "success" | "warning" | "destructive" | "outline";

export const Badge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }>(
  ({ className = "", variant = "default", children, ...props }, ref) => {
    const variants: Record<BadgeVariant, string> = {
      default: "bg-muted text-foreground",
      success: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20",
      warning: "bg-amber-500/15 text-amber-400 border border-amber-500/20",
      destructive: "bg-red-500/15 text-red-400 border border-red-500/20",
      outline: "bg-transparent border border-border text-foreground",
    };

    return (
      <span
        ref={ref}
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
