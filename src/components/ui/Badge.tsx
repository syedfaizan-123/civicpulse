"use client";

import { HTMLAttributes, forwardRef } from "react";

type BadgeVariant = "default" | "success" | "warning" | "destructive" | "outline" | "info";

const variants: Record<BadgeVariant, string> = {
  default: "bg-bg-muted text-text-secondary border border-border-light",
  success: "bg-success/10 text-success border border-success/20",
  warning: "bg-warning/10 text-warning border border-warning/20",
  destructive: "bg-error/10 text-error border border-error/20",
  info: "bg-info/10 text-info border border-info/20",
  outline: "bg-transparent text-text-secondary border border-border-medium",
};

export const Badge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }>(
  ({ className = "", variant = "default", children, ...props }, ref) => (
    <span
      ref={ref}
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
);

Badge.displayName = "Badge";