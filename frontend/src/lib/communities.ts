export interface CommunityItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  member_count: number;
  questions_count: number;
  discussions_count: number;
  trending?: boolean;
  icon: string;
  moderators: string[];
  recentQuestions: Array<{ title: string; answers: number; views: number }>;
  recentDiscussions: Array<{
    title: string;
    replies: number;
    lastActivity: string;
  }>;
  resources: Array<{ title: string; type: string }>;
}

export function normalizeCommunity(value: any): CommunityItem {
  return {
    id: value?.id ?? value?.slug ?? "",
    slug: value?.slug ?? value?.id ?? "",
    name: value?.name ?? "Community",
    description:
      value?.description ??
      "A collaborative community for learning and discussion.",
    category: value?.category ?? "Community",
    difficulty: value?.difficulty ?? "Intermediate",
    member_count: Number(value?.member_count ?? 0),
    questions_count: Number(
      value?.question_count ?? value?.questions_count ?? 0,
    ),
    discussions_count: Number(
      value?.discussion_count ?? value?.discussions_count ?? 0,
    ),
    trending: Boolean(value?.is_trending ?? value?.trending),
    icon: value?.icon ?? "🌐",
    moderators: Array.isArray(value?.moderators) ? value.moderators : [],
    recentQuestions: Array.isArray(value?.recent_questions)
      ? value.recent_questions.map((item: any) => ({
          title: item?.title ?? "",
          answers: Number(item?.answers ?? 0),
          views: Number(item?.views ?? 0),
        }))
      : [],
    recentDiscussions: Array.isArray(value?.recent_discussions)
      ? value.recent_discussions.map((item: any) => ({
          title: item?.title ?? "",
          replies: Number(item?.replies ?? 0),
          lastActivity: item?.lastActivity ?? "recently",
        }))
      : [],
    resources: Array.isArray(value?.resources)
      ? value.resources.map((item: any) => ({
          title: item?.title ?? "",
          type: item?.type ?? "Resource",
        }))
      : [],
  };
}
