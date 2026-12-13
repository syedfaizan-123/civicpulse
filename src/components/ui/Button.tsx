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
  "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover focus:ring-primary",
  secondary: "bg-muted text-foreground hover:bg-muted/80 focus:ring-border",
  outline: "border border-border bg-transparent hover:bg-muted focus:ring-border",
  ghost: "bg-transparent hover:bg-muted focus:ring-border",
  destructive: "bg-destructive text-destructive-foreground hover:brightness-95 focus:ring-destructive",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-6 py-3 text-base gap-2",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", asChild, children, ...props }, ref) => {
    const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

    if (asChild) {
      if (isValidElement(children)) {
        const child = children as ReactElement<Record<string, unknown>>;
        const childProps = child.props as Record<string, unknown>;
        const childClassName = (childProps.className as string) ?? "";
        // Don't pass ref to child - let the child (e.g., Link) handle its own ref
        const { ref: _unused, ...restChildProps } = childProps;
        const mergedProps: Record<string, unknown> = {
          ...restChildProps,
          className: `${classes} ${childClassName}`.trim(),
        };
        return cloneElement(child, mergedProps);
      }
      // Fallback: render children as-is with button styles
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