import type { ReactNode } from "react";

import { Inbox } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="border-dashed shadow-none">
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <div className="rounded-full bg-muted p-4">
          <Inbox className="size-7 text-muted-foreground" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{title}</h2>

          {description && (
            <p className="max-w-sm text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {action}
      </CardContent>
    </Card>
  );
}
