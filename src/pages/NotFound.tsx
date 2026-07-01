import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FadeUp, FadeItem } from "@/components/FadeUp";

export default function NotFound() {
  return (
    <FadeUp className="flex min-h-[60vh] items-center justify-center">
      <FadeItem>
        <Card className="flex max-w-md flex-col items-center gap-4 px-10 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
            <Compass className="size-6" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Page not found</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              That route doesn't exist in Munim. Let's get you back on track.
            </p>
          </div>
          <Button asChild>
            <Link to="/">
              <ArrowLeft className="size-4" /> Back to Dashboard
            </Link>
          </Button>
        </Card>
      </FadeItem>
    </FadeUp>
  );
}
