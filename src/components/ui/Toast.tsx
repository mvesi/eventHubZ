import { create } from "zustand";
import { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastStore {
  toasts: ToastItem[];
  push: (tone: ToastTone, message: string) => void;
  dismiss: (id: number) => void;
}

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (tone, message) =>
    set((s) => ({
      toasts: [...s.toasts, { id: Date.now() + Math.random(), tone, message }],
    })),
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Fire-and-forget toast helpers usable from anywhere. */
export const toast = {
  success: (m: string) => useToastStore.getState().push("success", m),
  error: (m: string) => useToastStore.getState().push("error", m),
  info: (m: string) => useToastStore.getState().push("info", m),
};

const config: Record<ToastTone, { icon: typeof CheckCircle2; ring: string }> = {
  success: { icon: CheckCircle2, ring: "text-live" },
  error: { icon: AlertCircle, ring: "text-danger" },
  info: { icon: Info, ring: "text-brand" },
};

function ToastRow({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);
  useEffect(() => {
    const t = setTimeout(() => dismiss(item.id), 3500);
    return () => clearTimeout(t);
  }, [item.id, dismiss]);

  const { icon: Icon, ring } = config[item.tone];
  return (
    <div
      role="status"
      className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-border bg-bg-card px-3.5 py-3 shadow-card animate-slide-up"
    >
      <Icon size={18} className={cn("mt-0.5 shrink-0", ring)} />
      <p className="flex-1 text-sm text-ink">{item.message}</p>
      <button
        onClick={() => dismiss(item.id)}
        aria-label="Dismiss"
        className="text-ink-faint hover:text-ink"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4"
      style={{ top: "calc(var(--sat) + 8px)" }}
    >
      {toasts.map((t) => (
        <ToastRow key={t.id} item={t} />
      ))}
    </div>
  );
}
