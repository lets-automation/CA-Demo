import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FadeUp, FadeItem } from "@/components/FadeUp";
import { Sparkles } from "lucide-react";

export function Placeholder({
  title,
  step,
}: {
  title: string;
  step: string;
}) {
  return (
    <FadeUp className="flex min-h-[60vh] items-center justify-center">
      <FadeItem>
        <Card className="flex max-w-md flex-col items-center gap-4 px-10 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
            <Sparkles className="size-6" />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Coming in a later step.
            </p>
          </div>
          <Badge variant="neutral">{step}</Badge>
        </Card>
      </FadeItem>
    </FadeUp>
  );
}
