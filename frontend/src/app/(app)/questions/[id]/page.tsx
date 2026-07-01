import { Metadata } from "next";
import QuestionDetailPageClient from "./QuestionDetailPageClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const id = resolvedParams.id;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1/questions/${id}`);
    if (res.ok) {
      const q = await res.json();
      return {
        title: `${q.title} | Quantum Community`,
        description: q.content.slice(0, 160),
      };
    }
  } catch (e) {
    // Ignore error and fall back to defaults
  }
  return {
    title: "Question Details | Quantum Community",
    description: "View community questions on quantum computing.",
  };
}

export default function QuestionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <QuestionDetailPageClient params={params} />;
}
