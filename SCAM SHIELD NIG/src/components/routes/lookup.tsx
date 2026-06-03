import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, Search, ArrowLeft, Sparkles } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const searchSchema = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/lookup")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Lookup · ScamShield NG" }] }),
  component: LookupPage,
});

function normalize(s: string) {
  return s.toLowerCase().replace(/[\s\-\(\)\+]/g, "");
}

function LookupPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const [input, setInput] = useState(q ?? "");

  const { data, isLoading } = useQuery({
    queryKey: ["lookup", q],
    enabled: !!q && q.length >= 3,
    queryFn: async () => {
      const norm = normalize(q!);
      const { data, error } = await supabase
        .from("reports")
        .select("id, target_type, target_value, category, description, status, confirmations_count, amount_lost, location, created_at")
        .ilike("target_normalized", `%${norm}%`)
        .order("confirmations_count", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });

  const score = data ? Math.min(100, data.reduce((acc, r) => acc + 15 + r.confirmations_count * 5, 0)) : 0;
  const risk = score >= 70 ? "high" : score >= 30 ? "medium" : data && data.length === 0 ? "clean" : "low";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    navigate({ to: "/lookup", search: { q: input.trim() } });
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground noise">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute inset-x-0 top-0 h-[400px] radial-glow opacity-50" />

      <div className="relative mx-auto max-w-3xl px-4 pt-28 pb-24">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <h1 className="font-display text-4xl md:text-5xl tracking-tight">Verify a target</h1>

        <form onSubmit={submit} className="relative mt-6">
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-primary/40 via-accent/40 to-primary/40 opacity-50 blur-xl" />
          <div className="relative flex items-center gap-2 rounded-2xl border border-border bg-surface/80 p-2 backdrop-blur-xl">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-background/60">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Phone, account, URL or @handle"
              className="flex-1 bg-transparent px-1 py-2 font-mono text-base focus:outline-none"
            />
            <button className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 transition">
              <Sparkles className="h-4 w-4" /> Verify
            </button>
          </div>
        </form>

        {q && q.length >= 3 && (
          <motion.div
            key={q}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-6"
          >
            {isLoading ? (
              <div className="text-sm text-muted-foreground">Scanning the network…</div>
            ) : data && data.length > 0 ? (
              <>
                <div className={`rounded-2xl border p-5 backdrop-blur ${
                  risk === "high" ? "border-danger/40 bg-danger/5" :
                  risk === "medium" ? "border-warning/40 bg-warning/5" :
                  "border-border bg-surface/60"
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`grid h-12 w-12 place-items-center rounded-xl ring-1 ${
                      risk === "high" ? "bg-danger/15 ring-danger/40" :
                      risk === "medium" ? "bg-warning/15 ring-warning/40" :
                      "bg-primary/15 ring-primary/40"
                    }`}>
                      <ShieldAlert className={`h-6 w-6 ${risk === "high" ? "text-danger" : risk === "medium" ? "text-warning" : "text-primary"}`} />
                    </div>
                    <div>
                      <p className="font-mono text-sm">{q}</p>
                      <p className="text-lg font-display">
                        {risk === "high" ? "High risk" : risk === "medium" ? "Caution" : "Low risk"} · Score {score}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Found <span className="text-foreground font-medium">{data.length}</span> matching report{data.length === 1 ? "" : "s"} in the community network.
                  </p>
                </div>

                <div className="mt-4 space-y-3">
                  {data.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-border/80 bg-surface/60 p-4 backdrop-blur">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm">{r.target_value}</span>
                        <span className="rounded-full bg-background/60 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground ring-1 ring-border">
                          {r.category.replace("_", " ")}
                        </span>
                        {r.status === "verified" && (
                          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary ring-1 ring-primary/40">
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-foreground/90">{r.description}</p>
                      <div className="mt-2 text-xs text-muted-foreground">
                        {r.confirmations_count} confirmations{r.location ? ` · ${r.location}` : ""}{r.amount_lost && Number(r.amount_lost) > 0 ? ` · ₦${Number(r.amount_lost).toLocaleString()} lost` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 backdrop-blur">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/15 ring-1 ring-primary/40">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-display text-lg">No reports found</p>
                    <p className="text-sm text-muted-foreground">This target isn't in our network — but absence of reports isn't proof of safety. Stay vigilant.</p>
                  </div>
                </div>
                <Link to="/report" className="mt-4 inline-block rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition">
                  Report it first
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}
