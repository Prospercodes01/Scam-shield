import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, ArrowLeft, ThumbsUp, MapPin, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/feed")({
  head: () => ({ meta: [{ title: "Community feed · ScamShield NG" }] }),
  component: FeedPage,
});

type Report = {
  id: string;
  target_type: string;
  target_value: string;
  category: string;
  description: string;
  amount_lost: number | null;
  location: string | null;
  status: string;
  confirmations_count: number;
  created_at: string;
  reporter_id: string;
  profiles: { display_name: string; reputation: number } | null;
};

function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return `${Math.floor(s)}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function FeedPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [myConfirmations, setMyConfirmations] = useState<Set<string>>(new Set());

  const { data: reports, isLoading } = useQuery({
    queryKey: ["reports-feed"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      const rows = (data ?? []) as Omit<Report, "profiles">[];
      const ids = Array.from(new Set(rows.map((r) => r.reporter_id)));
      let profileMap: Record<string, { display_name: string; reputation: number }> = {};
      if (ids.length) {
        const { data: profs } = await supabase
          .from("profiles")
          .select("id, display_name, reputation")
          .in("id", ids);
        for (const p of profs ?? []) profileMap[p.id] = { display_name: p.display_name, reputation: p.reputation };
      }
      return rows.map((r) => ({ ...r, profiles: profileMap[r.reporter_id] ?? null })) as Report[];
    },
  });

  useEffect(() => {
    if (!user) { setMyConfirmations(new Set()); return; }
    supabase.from("confirmations").select("report_id").eq("user_id", user.id).then(({ data }) => {
      setMyConfirmations(new Set((data ?? []).map((r) => r.report_id)));
    });
  }, [user, reports]);

  async function toggleConfirm(reportId: string) {
    if (!user) { toast.error("Sign in to confirm"); return; }
    const has = myConfirmations.has(reportId);
    if (has) {
      const { error } = await supabase.from("confirmations").delete().eq("report_id", reportId).eq("user_id", user.id);
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("confirmations").insert({ report_id: reportId, user_id: user.id });
      if (error) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["reports-feed"] });
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground noise">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="relative mx-auto max-w-3xl px-4 pt-28 pb-24">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-4xl md:text-5xl tracking-tight">Community feed</h1>
            <p className="mt-2 text-sm text-muted-foreground">Latest reports. Confirm what you've also seen.</p>
          </div>
          <Link to="/report" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition">
            Report
          </Link>
        </div>

        <div className="mt-8 space-y-4">
          {isLoading && <div className="text-sm text-muted-foreground">Loading reports…</div>}
          {!isLoading && reports?.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-10 text-center">
              <p className="text-sm text-muted-foreground">No reports yet. Be the first to protect others.</p>
              <Link to="/report" className="mt-4 inline-block rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Submit a report
              </Link>
            </div>
          )}
          {reports?.map((r, i) => {
            const verified = r.status === "verified";
            const confirmed = myConfirmations.has(r.id);
            return (
              <motion.article
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(i * 0.03, 0.3) }}
                className="rounded-2xl border border-border/80 bg-surface/60 p-5 backdrop-blur"
              >
                <div className="flex items-start gap-3">
                  <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${
                    verified ? "bg-primary/15 ring-primary/40" : "bg-danger/15 ring-danger/40"
                  }`}>
                    {verified ? <ShieldCheck className="h-5 w-5 text-primary" /> : <ShieldAlert className="h-5 w-5 text-danger" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm">{r.target_value}</span>
                      <span className="rounded-full bg-background/60 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground ring-1 ring-border">
                        {r.target_type}
                      </span>
                      <span className="rounded-full bg-background/60 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground ring-1 ring-border">
                        {r.category.replace("_", " ")}
                      </span>
                      {verified && (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary ring-1 ring-primary/40">
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-foreground/90 leading-relaxed">{r.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {timeAgo(r.created_at)}</span>
                      {r.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {r.location}</span>}
                      {r.amount_lost != null && Number(r.amount_lost) > 0 && <span className="font-mono">₦{Number(r.amount_lost).toLocaleString()} lost</span>}
                      <span>by {r.profiles?.display_name ?? "Anonymous"}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                  <span className="text-xs text-muted-foreground">
                    <span className="font-mono text-foreground">{r.confirmations_count}</span> confirmation{r.confirmations_count === 1 ? "" : "s"}
                  </span>
                  <button
                    onClick={() => toggleConfirm(r.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      confirmed
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> {confirmed ? "Confirmed" : "I've seen this too"}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
