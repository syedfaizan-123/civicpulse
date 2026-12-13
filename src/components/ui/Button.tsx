"use client";

import { ButtonHTMLAttributes, isValidElement, cloneElement, forwardRef, ReactElement } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
};

const base =
  "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  primary: "bg-text-primary text-surface-elevated hover:bg-text-primary/90 focus-visible:ring-text-primary active:scale-[0.98]",
  secondary: "bg-bg-muted text-text-primary hover:bg-bg-muted/80 focus-visible:ring-border-medium border border-border-light active:scale-[0.98]",
  outline: "border-2 border-text-primary bg-transparent text-text-primary hover:bg-text-primary/5 focus-visible:ring-text-primary active:scale-[0.98]",
  ghost: "bg-transparent text-text-secondary hover:bg-bg-muted hover:text-text-primary focus-visible:ring-border-medium active:scale-[0.98]",
  destructive: "bg-error text-surface-elevated hover:bg-error/90 focus-visible:ring-error active:scale-[0.98]",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-sm gap-2",
  md: "px-6 py-3 text-base gap-2.5",
  lg: "px-8 py-4 text-lg gap-3",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", asChild, children, ...props }, ref) => {
    const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

    if (asChild) {
      if (isValidElement(children)) {
        const child = children as ReactElement<Record<string, unknown>>;
        const childProps = child.props as Record<string, unknown>;
        const childClassName = (childProps.className as string) ?? "";
        const { ref: _unused, ...restChildProps } = childProps;
        const mergedProps: Record<string, unknown> = {
          ...restChildProps,
          className: `${classes} ${childClassName}`.trim(),
        };
        return cloneElement(child, mergedProps);
      }
      return (
        <span ref={ref} className={classes} {...props}>
          {children}
        </span>
      );
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";