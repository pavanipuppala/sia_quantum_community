import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

export function QuestionSkeleton() {
  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b pb-6">
        <Skeleton className="h-9 w-3/4 animate-pulse" />
        <div className="flex gap-4">
          <Skeleton className="h-4 w-24 animate-pulse" />
          <Skeleton className="h-4 w-32 animate-pulse" />
          <Skeleton className="h-4 w-16 animate-pulse" />
        </div>
      </div>

      <div className="flex gap-6">
        {/* Votes */}
        <div className="flex flex-col items-center gap-2 w-12 shrink-0">
          <Skeleton className="h-10 w-10 rounded-full animate-pulse" />
          <Skeleton className="h-6 w-6 animate-pulse" />
          <Skeleton className="h-10 w-10 rounded-full animate-pulse" />
        </div>

        {/* Content */}
        <div className="flex flex-col gap-4 flex-1">
          <Skeleton className="h-4 w-full animate-pulse" />
          <Skeleton className="h-4 w-full animate-pulse" />
          <Skeleton className="h-4 w-5/6 animate-pulse" />
          <Skeleton className="h-4 w-4/6 animate-pulse" />
          
          <div className="flex justify-end mt-4">
            <Skeleton className="h-12 w-40 animate-pulse" />
          </div>
        </div>
      </div>

      <Separator />

      {/* Answers */}
      <div className="flex flex-col gap-6">
        <Skeleton className="h-7 w-32 animate-pulse" />
        {[1, 2].map((i) => (
          <div key={i} className="flex gap-6 py-4 border-b">
            <div className="flex flex-col items-center gap-2 w-12 shrink-0">
              <Skeleton className="h-10 w-10 rounded-full animate-pulse" />
              <Skeleton className="h-6 w-6 animate-pulse" />
              <Skeleton className="h-10 w-10 rounded-full animate-pulse" />
            </div>
            <div className="flex flex-col gap-3 flex-1">
              <Skeleton className="h-4 w-full animate-pulse" />
              <Skeleton className="h-4 w-5/6 animate-pulse" />
              <Skeleton className="h-4 w-4/6 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
