import { Compass } from "lucide-react";
import { StyledLink } from "@/components/ui/StyledLink";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mx-auto mb-6 h-14 w-14 rounded-full bg-bg-muted border border-border-light flex items-center justify-center">
        <Compass className="h-7 w-7 text-text-primary" aria-hidden="true" />
      </div>
      <h1 className="font-heading font-semibold text-2xl text-text-primary mb-2">Page not found</h1>
      <p className="text-text-secondary mb-8">
        The page you&apos;re looking for doesn&apos;t exist, or the challenge may have been removed.
      </p>
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <StyledLink href="/challenges" variant="primary">
          Browse Challenges
        </StyledLink>
        <StyledLink href="/" variant="outline">
          Go Home
        </StyledLink>
      </div>
    </div>
  );
}