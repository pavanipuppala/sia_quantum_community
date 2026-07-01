import Link from "next/link";
import { Atom } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t bg-background py-12">
      <div className="container px-4 md:px-6 mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <Atom className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold">Quantum Community</span>
        </div>
        <p className="text-sm text-muted-foreground">
          © 2026 SIA Software Innovations. All rights reserved.
        </p>
        <div className="flex gap-4">
          <Link href="/privacy" className="text-sm text-muted-foreground hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-sm text-muted-foreground hover:underline">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
