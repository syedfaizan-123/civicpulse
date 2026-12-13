"use client";

import { HTMLAttributes, forwardRef } from "react";
import { Button } from "@/components/ui/Button";

export const EmptyState = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { 
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: { label: string; href: string };
}>(
  ({ className = "", icon, title, description, action, ...props }, ref) => (
    <div
      ref={ref}
      className={`flex flex-col items-center text-center py-16 px-4 ${className}`}
      {...props}
    >
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-sm">{description}</p>
      {action && (
        <Button asChild>
          <a href={action.href}>{action.label}</a>
        </Button>
      )}
    </div>
  )
);

EmptyState.displayName = "EmptyState";
