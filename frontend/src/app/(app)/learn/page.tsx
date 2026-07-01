"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchApi } from "@/lib/api";
import {
  BookOpen,
  Clock,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
  ArrowRight,
  BookMarked,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function LearnPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadLearnContent() {
      try {
        const response = await fetchApi("/learn");
        setData(response);
      } catch (err) {
        console.error("Failed to load learn content:", err);
      } finally {
        setLoading(false);
      }
    }

    loadLearnContent();
  }, []);

  const filteredArticles = useMemo(() => {
    if (!data?.articles) return [];
    const query = search.toLowerCase();
    return data.articles.filter((article: any) => {
      if (!query) return true;
      return [article.title, article.content, article.category].some(
        (value: string | undefined) => value?.toLowerCase().includes(query),
      );
    });
  }, [data, search]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <section className="rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-background p-8 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge className="w-fit bg-primary/10 text-primary hover:bg-primary/20">
              Learn
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              A focused home for quantum learning
            </h1>
            <p className="text-muted-foreground">
              Discover learning paths, instructor-verified articles, tutorials,
              and references in one place.
            </p>
          </div>
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search learn content"
              className="pl-10"
            />
          </div>
        </div>
      </section>

      {/* Featured Learning Paths */}
      {(data?.featured_learning_paths?.length > 0) && (
        <section className="space-y-5">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-amber-500" /> Featured Paths
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.featured_learning_paths.map((path: any) => (
              <div
                key={path.title}
                className="group flex flex-col rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-primary/10 transition-colors" />
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <Badge variant={path.level === 'Beginner' ? 'default' : 'secondary'} className="font-semibold shadow-sm">
                    {path.level}
                  </Badge>
                </div>
                <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors relative z-10">{path.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-6 relative z-10">
                  {path.description}
                </p>
                <div className="mt-auto flex items-center justify-between text-sm text-muted-foreground pt-4 border-t relative z-10">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="h-4 w-4" /> {path.duration}
                  </div>
                  <Button variant="ghost" size="sm" className="group-hover:translate-x-1 transition-transform p-0 h-auto font-semibold text-primary">
                    Start <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10">
        
        {/* Main Content Area: Articles */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2 border-b pb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-blue-500" /> 
              {search ? 'Search Results' : 'Featured Articles'}
            </h2>
            <Badge variant="outline" className="bg-muted/50">{filteredArticles.length} found</Badge>
          </div>

          {filteredArticles.length > 0 ? (
            <div className="space-y-4">
              {filteredArticles.map((article: any) => (
                <Link
                  key={article.id}
                  href={`/learn/${article.slug}`}
                  className="group flex flex-col sm:flex-row gap-5 rounded-2xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className="sm:w-1/3 h-40 sm:h-auto bg-gradient-to-br from-muted to-muted/50 rounded-xl flex items-center justify-center border shrink-0 overflow-hidden relative">
                    <BookOpen className="h-12 w-12 text-muted-foreground/20 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                      <Badge className="bg-background/90 backdrop-blur text-foreground shadow-sm hover:bg-background">{article.category || "General"}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-col flex-1 py-1">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider">{article.difficulty || "Beginner"}</Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10">
                        <BookMarked className="h-4 w-4" />
                      </Button>
                    </div>
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors leading-tight mb-2">
                      {article.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                      {article.content.replace(/#/g, "").slice(0, 180)}...
                    </p>
                    <div className="mt-auto pt-4 flex items-center gap-5 text-sm font-medium text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {article.reading_time_minutes} min
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4" />
                        {article.view_count} views
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed bg-muted/10 p-12 flex flex-col items-center justify-center text-center">
              <Search className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold">No matches found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mt-1">
                We couldn't find any articles matching "{search}". Try adjusting your keywords.
              </p>
            </div>
          )}
        </div>

        {/* Sidebar Area */}
        <div className="space-y-8">
          
          {/* Beginner Roadmap */}
          {(data?.beginner_roadmap?.length > 0) && (
            <div className="rounded-2xl border bg-card p-6 shadow-sm relative overflow-hidden">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-green-500/10 rounded-full blur-2xl" />
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-green-500" /> Beginner Roadmap
              </h2>
              <div className="relative pl-4 space-y-6 before:absolute before:inset-y-2 before:left-[19px] before:w-0.5 before:bg-muted">
                {data.beginner_roadmap.map((step: string, index: number) => (
                  <div key={step} className="relative flex items-center gap-4 group">
                    <div className={`absolute -left-[27px] h-4 w-4 rounded-full border-2 bg-background flex items-center justify-center transition-colors ${index === 0 ? 'border-green-500 bg-green-500/10' : 'border-muted-foreground/30 group-hover:border-primary/50'}`}>
                      {index === 0 && <div className="h-1.5 w-1.5 rounded-full bg-green-500" />}
                    </div>
                    <div className={`font-medium text-sm transition-colors ${index === 0 ? 'text-foreground font-semibold' : 'text-muted-foreground group-hover:text-foreground'}`}>
                      {step}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tutorials */}
          {(data?.tutorials?.length > 0) && (
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                <Clock className="h-5 w-5 text-rose-500" /> Quick Tutorials
              </h2>
              <div className="space-y-3">
                {data.tutorials.map((tutorial: any) => (
                  <a
                    key={tutorial.title}
                    href={tutorial.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col gap-1 rounded-xl border bg-muted/20 p-4 transition-all hover:bg-background hover:border-rose-500/30 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-sm group-hover:text-rose-600 transition-colors">{tutorial.title}</p>
                      <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground opacity-50 group-hover:opacity-100 group-hover:text-rose-600 transition-all" />
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {tutorial.description}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* External References */}
          {(data?.external_references?.length > 0) && (
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                <ExternalLink className="h-5 w-5 text-purple-500" /> Reference Material
              </h2>
              <div className="space-y-2">
                {data.external_references.map((reference: any) => (
                  <a
                    key={reference.title}
                    href={reference.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between group rounded-lg border border-transparent hover:border-border hover:bg-muted/30 p-3 -mx-3 transition-all"
                  >
                    <div>
                      <p className="font-semibold text-sm group-hover:text-primary transition-colors">{reference.title}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-1">
                        {reference.category}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
