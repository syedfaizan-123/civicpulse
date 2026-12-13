"use client";

import { HTMLAttributes, forwardRef } from "react";
import { StyledLink } from "@/components/ui/StyledLink";

export const EmptyState = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { 
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: { label: string; href: string };
}>(
  ({ className = "", icon, title, description, action, ...props }, ref) => (
    <div
      ref={ref}
      className={`flex flex-col items-center text-center py-16 px-6 ${className}`}
      {...props}
    >
      <div className="mb-6 w-20 h-20 rounded-2xl bg-bg-muted flex items-center justify-center text-text-muted">
        {icon}
      </div>
      <h3 className="font-heading text-2xl font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-text-secondary mb-8 max-w-sm leading-relaxed">{description}</p>
      {action && (
        <StyledLink href={action.href} variant="primary" className="w-full sm:w-auto">
          {action.label}
        </StyledLink>
      )}
    </div>
  )
);

EmptyState.displayName = "EmptyState";