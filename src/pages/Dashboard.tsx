import { useState } from "react";
import { LogOut, UserCircle2, ShieldCheck } from "lucide-react";
import { Header, HeaderAvatar } from "@/components/layout/Header";
import { ScheduleList } from "@/components/schedule/ScheduleList";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useScheduleRealtime } from "@/features/schedule/useScheduleRealtime";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuthStore } from "@/store/useAuth";
import { supabase } from "@/lib/supabase";
import { toast } from "@/components/ui/Toast";

export function Dashboard() {
  useScheduleRealtime();
  useNotifications();
  const me = useAuthStore((s) => s.profile);
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <>
      <Header
        title="Show Flow"
        subtitle="Real-time run of show"
        right={<HeaderAvatar name={me?.full_name} url={me?.avatar_url} onClick={() => setAccountOpen(true)} />}
      />

      <ScheduleList />

      <Sheet open={accountOpen} onClose={() => setAccountOpen(false)} title="Account">
        <div className="flex items-center gap-3 py-1">
          <Avatar name={me?.full_name} url={me?.avatar_url} size="lg" />
          <div className="min-w-0">
            <div className="truncate text-base font-semibold text-ink">
              {me?.full_name ?? me?.email}
            </div>
            {me?.title && <div className="truncate text-sm text-ink-muted">{me.title}</div>}
            {me?.role === "admin" && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
                <ShieldCheck size={12} /> Admin
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="rounded-xl bg-bg-subtle p-3 text-sm text-ink-muted">
            <div className="flex items-center gap-2">
              <UserCircle2 size={16} className="text-ink-faint" />
              {me?.email}
            </div>
          </div>

          <Button
            variant="danger"
            size="lg"
            className="w-full"
            onClick={async () => {
              await supabase.auth.signOut();
              toast.info("Signed out");
            }}
          >
            <LogOut size={18} /> Sign out
          </Button>
        </div>
      </Sheet>
    </>
  );
}
