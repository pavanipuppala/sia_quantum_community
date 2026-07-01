"use client";

import { redirect } from "next/navigation";

export default function KnowledgeArticlePage({
  params,
}: {
  params: Promise<{ articleSlug: string }>;
}) {
  void params;
  redirect("/learn");
}
