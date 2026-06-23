import { useState } from "react";
import { Mail, CalendarClock } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";

export function Login() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSent(true);
    toast.success("Check your inbox for the sign-in link.");
  }

  return (
    <div
      className="flex min-h-full flex-col items-center justify-center px-6"
      style={{ paddingTop: "var(--sat)", paddingBottom: "var(--sab)" }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <CalendarClock size={32} />
          </div>
          <h1 className="text-2xl font-bold text-ink">EventHubZ</h1>
          <p className="mt-1 text-sm text-ink-muted">
            On-site event operations command center
          </p>
        </div>

        {!isSupabaseConfigured ? (
          <div className="card p-4">
            <h2 className="text-sm font-semibold text-ink">Almost ready</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Copy <code className="rounded bg-bg-subtle px-1">.env.example</code> to{" "}
              <code className="rounded bg-bg-subtle px-1">.env</code> and add your
              Supabase project URL + anon key, then restart the dev server.
            </p>
          </div>
        ) : sent ? (
          <div className="card p-5 text-center">
            <Mail size={28} className="mx-auto mb-2 text-brand" />
            <h2 className="text-base font-semibold text-ink">Check your email</h2>
            <p className="mt-1 text-sm text-ink-muted">
              We sent a sign-in link to <strong className="text-ink">{email}</strong>.
              Tap it to open EventHubZ.
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSent(false);
                setEmail("");
              }}
            >
              Use a different email
            </Button>
          </div>
        ) : (
          <form onSubmit={sendMagicLink} className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-muted">
                Work email
              </span>
              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input pl-10"
                />
              </div>
            </label>
            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Send sign-in link
            </Button>
            <p className="px-2 text-center text-xs text-ink-faint">
              We&apos;ll email a passwordless link. No password to remember.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
