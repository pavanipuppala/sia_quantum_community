import { BookOpen, MessagesSquare, Trophy, ShieldCheck } from "lucide-react";

export function FeatureShowcase() {
  const features = [
    {
      title: "Structured Discussions",
      description: "Engage in high-quality academic discussions separated by course, module, and difficulty.",
      icon: MessagesSquare,
    },
    {
      title: "Verified Knowledge Base",
      description: "Instructor-verified answers are automatically curated into a permanent learning repository.",
      icon: ShieldCheck,
    },
    {
      title: "Learning Journeys",
      description: "Track your progress, earn points, and level up your quantum computing expertise.",
      icon: Trophy,
    },
    {
      title: "Curated Resources",
      description: "Access a rich library of Qiskit notebooks, research papers, and lecture materials.",
      icon: BookOpen,
    },
  ];

  return (
    <section id="features" className="w-full py-24 bg-white dark:bg-background">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Why Quantum Community?</h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
            Unlike social media, our platform is designed exclusively for deep educational focus and long-term knowledge retention.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 border rounded-2xl bg-card text-card-foreground shadow-sm transition-all hover:shadow-md">
              <div className="p-3 rounded-full bg-primary/10 mb-4">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
