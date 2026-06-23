import { Routes, Route, Navigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Login } from "@/pages/Login";
import { Dashboard } from "@/pages/Dashboard";
import { ModulePage } from "@/pages/ModulePage";
import { useAuth } from "@/hooks/useAuth";
import { ALL_MODULE_IDS } from "@/lib/modules";

export default function App() {
  // Single auth subscription at the root; everything else reads from the store.
  useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Authenticated app shell wraps every module route. */}
      <Route
        path="/*"
        element={
          <RequireAuth>
            <AppShell>
              <Routes>
                <Route index element={<Dashboard />} />
                {ALL_MODULE_IDS.filter((id) => id !== "dashboard").map((id) => (
                  <Route key={id} path={id} element={<ModulePage id={id} />} />
                ))}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </RequireAuth>
        }
      />
    </Routes>
  );
}
