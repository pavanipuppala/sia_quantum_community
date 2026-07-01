import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="w-full py-24 md:py-32 lg:py-48 flex items-center justify-center bg-gradient-to-b from-background to-muted/20">
      <div className="container px-4 md:px-6 flex flex-col items-center text-center space-y-8">
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
            Master Quantum Computing <br className="hidden sm:inline" />
            <span className="text-primary text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Together.</span>
          </h1>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            The enterprise educational platform for quantum learners. 
            Join structured discussions, solve complex problems, and build a verified knowledge base.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/register">
            <Button size="lg" className="w-full sm:w-auto h-12 px-8">
              Start Learning Journey
            </Button>
          </Link>
          <Link href="/discussions">
            <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8">
              Explore Discussions
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
