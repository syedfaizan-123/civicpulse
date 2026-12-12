import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mx-auto mb-6 h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center">
        <Compass className="h-7 w-7 text-amber-600" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Page not found</h1>
      <p className="text-slate-600 mb-8">
        The page you&apos;re looking for doesn&apos;t exist, or the challenge may have been removed.
      </p>
      <div className="flex justify-center gap-3">
        <Button asChild>
          <Link href="/challenges">Browse challenges</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
