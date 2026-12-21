import { Card, CardContent } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

type LoadingStateProps = {
  count?: number;
};

export function LoadingState({ count = 3 }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading content"
      className="grid gap-4 md:grid-cols-3"
    >
      {Array.from({ length: count }, (_, index) => (
        <Card key={index}>
          <CardContent className="space-y-4 py-6">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
