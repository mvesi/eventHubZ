import { Header } from "@/components/layout/Header";
import { EmptyState } from "@/components/ui/EmptyState";
import { MODULES, type ModuleId } from "@/lib/modules";

/**
 * Generic page for the 11 scaffolded modules. Each renders a glanceable summary
 * of what the module will do, the fields it'll expose, and a clear "coming in v2"
 * callout — so the navigation is real and the placeholders feel intentional.
 */
export function ModulePage({ id }: { id: ModuleId }) {
  const m = MODULES[id];
  const Icon = m.icon;

  return (
    <>
      <Header title={m.label} subtitle={m.ready ? "Live" : "Coming soon"} />
      <div className="px-4 py-6">
        <EmptyState
          icon={<Icon size={24} />}
          title={m.label}
          description={m.summary}
        />

        {m.fields && m.fields.length > 0 && (
          <div className="card mt-4 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
              Planned fields
            </h3>
            <ul className="space-y-1.5">
              {m.fields.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-ink-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-6 px-2 text-center text-xs text-ink-faint">
          This module is scaffolded in v1 and fully wired in the next release.
          The Show Flow dashboard is live now.
        </p>
      </div>
    </>
  );
}
