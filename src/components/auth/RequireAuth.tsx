import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Spinner } from "@/components/ui/Spinner";
import { useAuthStore } from "@/store/useAuth";

/**
 * Route guard. While we resolve the initial session we show a centered spinner.
 * Once resolved, signed-out users are bounced to /login.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, session } = useAuthStore();

  if (!ready) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
