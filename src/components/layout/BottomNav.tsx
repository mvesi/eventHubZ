import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { MODULES, NAV_PRIMARY, ALL_MODULE_IDS, type ModuleId } from "@/lib/modules";
import { cn } from "@/lib/utils";

/**
 * Mobile-first navigation. The 5 primary modules get a thumb-reachable icon bar
 * pinned to the bottom; the rest live behind a "More" sheet that slides up.
 */
export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const activeId = ALL_MODULE_IDS.find((id) =>
    location.pathname === "/" ? id === "dashboard" : location.pathname.startsWith(`/${id}`),
  );

  const go = (id: ModuleId) => {
    setMoreOpen(false);
    navigate(id === "dashboard" ? "/" : `/${id}`);
  };

  const secondaryIds = ALL_MODULE_IDS.filter((id) => !NAV_PRIMARY.includes(id));

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 backdrop-blur-md"
        style={{ paddingBottom: "var(--sab)" }}
        aria-label="Primary"
      >
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {NAV_PRIMARY.map((id) => (
            <NavButton
              key={id}
              id={id}
              active={activeId === id}
              onClick={() => go(id)}
            />
          ))}
          <NavButton
            id={null}
            label="More"
            icon={moreOpen ? X : Menu}
            active={moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
          />
        </div>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/60 animate-fade-in"
            onClick={() => setMoreOpen(false)}
          />
          <div
            className="absolute inset-x-0 bottom-0 grid grid-cols-3 gap-2 rounded-t-2xl border-t border-border bg-bg-card p-4 shadow-sheet animate-slide-up"
            style={{ paddingBottom: "calc(var(--sab) + 16px)" }}
          >
            <div className="col-span-3 mb-1 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">All modules</h2>
            </div>
            {secondaryIds.map((id) => {
              const m = MODULES[id];
              const Icon = m.icon;
              return (
                <button
                  key={id}
                  onClick={() => go(id)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center active:scale-95",
                    activeId === id
                      ? "border-brand/40 bg-brand-soft text-brand"
                      : "border-border bg-bg-subtle text-ink-muted",
                  )}
                >
                  <Icon size={20} />
                  <span className="text-xs font-medium leading-tight">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

interface NavButtonProps {
  id: ModuleId | null;
  active: boolean;
  onClick: () => void;
  label?: string;
  icon?: typeof Menu;
}

function NavButton({ id, active, onClick, label, icon }: NavButtonProps) {
  const m = id ? MODULES[id] : null;
  const Icon = icon ?? m?.icon ?? Menu;
  const text = label ?? m?.short ?? "";
  return (
    <button
      onClick={onClick}
      aria-label={label ?? m?.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition active:scale-95",
        active ? "text-brand" : "text-ink-muted",
      )}
    >
      <Icon size={22} strokeWidth={active ? 2.4 : 2} />
      <span className="leading-none">{text}</span>
    </button>
  );
}
