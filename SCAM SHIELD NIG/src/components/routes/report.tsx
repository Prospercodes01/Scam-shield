import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/report")({
  head: () => ({ meta: [{ title: "Report a scam · ScamShield NG" }] }),
  component: ReportPage,
});

const targetTypes = [
  { v: "phone", l: "Phone number" },
  { v: "account", l: "Bank account" },
  { v: "website", l: "Website / URL" },
  { v: "handle", l: "Social handle" },
] as const;

const categories = [
  { v: "marketplace", l: "Marketplace fraud" },
  { v: "pos_fraud", l: "POS / fake alert" },
  { v: "romance", l: "Romance scam" },
  { v: "investment", l: "Investment / Ponzi" },
  { v: "impersonation", l: "Impersonation" },
  { v: "phishing", l: "Phishing" },
  { v: "employment", l: "Fake job" },
  { v: "other", l: "Other" },
] as const;

const schema = z.object({
  target_type: z.enum(["phone", "account", "website", "handle"]),
  target_value: z.string().trim().min(3).max(200),
  category: z.enum(["marketplace", "pos_fraud", "romance", "investment", "impersonation", "phishing", "employment", "other"]),
  description: z.string().trim().min(10, "At least 10 characters").max(2000),
  amount_lost: z.number().min(0).max(1_000_000_000).optional(),
  location: z.string().trim().max(100).optional(),
});

function ReportPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<{
    target_type: "phone" | "account" | "website" | "handle";
    target_value: string;
    category: "marketplace" | "pos_fraud" | "romance" | "investment" | "impersonation" | "phishing" | "employment" | "other";
    description: string;
    amount_lost: string;
    location: string;
  }>({
    target_type: "phone",
    target_value: "",
    category: "marketplace",
    description: "",
    amount_lost: "",
    location: "",
  });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [user, loading, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      const parsed = schema.parse({
        ...form,
        amount_lost: form.amount_lost ? Number(form.amount_lost) : 0,
        location: form.location || undefined,
      });
      const { error } = await supabase.from("reports").insert({
        reporter_id: user.id,
        target_type: parsed.target_type,
        target_value: parsed.target_value,
        target_normalized: parsed.target_value,
        category: parsed.category,
        description: parsed.description,
        amount_lost: parsed.amount_lost ?? 0,
        location: parsed.location ?? null,
      });
      if (error) throw error;
      toast.success("Report submitted. Thank you for protecting others.");
      navigate({ to: "/feed" });
    } catch (err) {
      const msg = err instanceof z.ZodError ? err.issues[0].message : err instanceof Error ? err.message : "Failed";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  if (loading || !user) return null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground noise">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="relative mx-auto max-w-2xl px-4 pt-28 pb-24">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-danger/15 ring-1 ring-danger/40">
              <ShieldAlert className="h-5 w-5 text-danger" />
            </div>
            <h1 className="font-display text-4xl tracking-tight">Report a scam</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Your report joins the public intelligence network. Verified by 5+ community confirmations.
          </p>
        </motion.div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-3xl border border-border/80 bg-surface/70 p-6 backdrop-blur-xl">
          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">What kind of target?</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {targetTypes.map((t) => (
                <button
                  type="button"
                  key={t.v}
                  onClick={() => setForm({ ...form, target_type: t.v })}
                  className={`rounded-xl border px-3 py-2.5 text-sm transition ${
                    form.target_type === t.v
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                  }`}
                >{t.l}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">The {form.target_type}</label>
            <input
              required
              value={form.target_value}
              onChange={(e) => setForm({ ...form, target_value: e.target.value })}
              placeholder={form.target_type === "phone" ? "08012345678" : form.target_type === "account" ? "0123456789 (GTB)" : form.target_type === "website" ? "scam-site.ng" : "@scammerhandle"}
              maxLength={200}
              className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 font-mono text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as typeof form.category })}
              className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:border-primary focus:outline-none"
            >
              {categories.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">What happened?</label>
            <textarea
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the scam in detail. Include any context that would help others spot it."
              className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:border-primary focus:outline-none resize-none"
            />
            <div className="mt-1 text-right text-xs text-muted-foreground">{form.description.length}/2000</div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">Amount lost (₦)</label>
              <input
                type="number" min={0}
                value={form.amount_lost}
                onChange={(e) => setForm({ ...form, amount_lost: e.target.value })}
                placeholder="0"
                className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 font-mono text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Lagos, Abuja…"
                maxLength={100}
                className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition shadow-glow disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit report
          </button>
        </form>
      </div>
    </main>
  );
}
