import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface PrototypeSyncAction {
  label: string;
  detail: string;
  providers?: string[];
}

interface PrototypeSyncPanelProps {
  title: string;
  description: string;
  actions: PrototypeSyncAction[];
  footnote?: string;
}

export function PrototypeSyncPanel({ title, description, actions, footnote }: PrototypeSyncPanelProps) {
  const [selectedAction, setSelectedAction] = useState<PrototypeSyncAction | null>(null);

  const handleSync = (label: string, provider?: string) => {
    const prefix = provider ? `${provider} ${label}` : label;
    toast.success(`${prefix} sync simulated`, {
      description: provider
        ? `Prototype mode: ${provider} would open a read-only consent flow.`
        : "Prototype mode: this shows the intended consent-based connection flow.",
    });
  };

  const handleAction = (action: PrototypeSyncAction) => {
    if (action.providers?.length) {
      setSelectedAction(action);
      return;
    }
    handleSync(action.label);
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-tight">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
          <p className="mt-2 text-sm font-semibold">Preview only: nothing connects yet.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[440px]">
          {actions.map((action) => (
            <Button
              key={action.label}
              type="button"
              variant="outline"
              className="h-auto justify-between gap-3 whitespace-normal rounded-xl px-4 py-3 text-left"
              onClick={() => handleAction(action)}
            >
              <span className="min-w-0">
                <span className="block font-semibold">{action.label}</span>
                <span className="block text-xs font-normal text-muted-foreground">{action.detail}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          ))}
        </div>
      </div>
      {selectedAction?.providers?.length ? (
        <div className="mt-4 rounded-xl bg-muted p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{selectedAction.label}</p>
              <p className="text-sm text-muted-foreground">Choose a provider to see how the read-only sync would work</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedAction(null)}>
              Close
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {selectedAction.providers.map((provider) => (
              <Button
                key={provider}
                type="button"
                variant="outline"
                className="justify-between bg-card"
                onClick={() => handleSync(selectedAction.label, provider)}
              >
                {provider}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      <p className="mt-4 text-sm text-muted-foreground">Read-only access, asked for before any connection. No money moves.</p>
      {footnote ? <p className="mt-1 text-xs text-muted-foreground">{footnote}</p> : null}
    </section>
  );
}
