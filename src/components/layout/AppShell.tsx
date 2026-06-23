import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/Toast";
import { BottomNav } from "./BottomNav";
import { cn } from "@/lib/utils";

/**
 * App-wide chrome: a centered, max-width mobile column with a bottom nav and the
 * toast viewport. Pages render their own Header (sticky at the top of the column).
 */
export function AppShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col">
      <main className={cn("flex-1 pb-20", className)}>{children}</main>
      <BottomNav />
      <Toaster />
    </div>
  );
}
