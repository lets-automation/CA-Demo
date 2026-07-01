import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/** Keeps a render error from white-screening the whole demo. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    // eslint-disable-next-line no-console
    console.error("Munim caught a render error:", error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="grid min-h-screen place-items-center bg-canvas p-6">
          <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
            <span className="grid size-12 place-items-center rounded-2xl bg-danger-soft text-danger">
              <AlertTriangle className="size-6" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Something went wrong</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                A part of the app hit an unexpected error. Reloading usually clears it.
              </p>
            </div>
            <Button onClick={() => window.location.reload()}>
              <RotateCcw className="size-4" /> Reload app
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
