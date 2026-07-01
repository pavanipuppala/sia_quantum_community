import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Atom } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between mx-auto px-4 md:px-8">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <Atom className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block">
              Quantum Community
            </span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 ml-6 text-sm font-medium">
            <Link href="#features" className="transition-colors hover:text-foreground/80 text-foreground/60">Features</Link>
            <Link href="#knowledge" className="transition-colors hover:text-foreground/80 text-foreground/60">Knowledge Base</Link>
            <Link href="#discussions" className="transition-colors hover:text-foreground/80 text-foreground/60">Discussions</Link>
          </nav>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Log in
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
