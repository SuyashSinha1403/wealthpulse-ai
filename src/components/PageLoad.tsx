import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** "loading" until the first answer arrives. A later refresh never goes back to it. */
export type LoadState = "loading" | "ready" | "failed";

/** A failed refresh keeps what is on the page; only a failed first load shows the message below. */
export const afterFailure = (state: LoadState): LoadState => (state === "ready" ? "ready" : "failed");

interface PageLoadProps {
  title: string;
  state: Exclude<LoadState, "ready">;
  onRetry: () => void;
}

/** Stands in for a page until its figures arrive, so a full account never looks empty. */
export function PageLoad({ title, state, onRetry }: PageLoadProps) {
  if (state === "failed") {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold leading-tight">{title}</h1>
        <div className="glass-card rounded-2xl p-5 sm:p-7">
          <p className="text-lg font-semibold">We couldn't load your figures.</p>
          <p className="mt-1 text-muted-foreground">Nothing is lost. Check your connection and try again.</p>
          <Button className="mt-4" onClick={onRetry}>Try again</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-5 sm:space-y-6" role="status" aria-live="polite">
      <div>
        <h1 className="text-3xl font-bold leading-tight">{title}</h1>
        <p className="text-muted-foreground">Loading your figures…</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
        {[0, 1].map((i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
      </div>
    </div>
  );
}
