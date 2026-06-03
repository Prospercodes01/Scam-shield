import { motion } from "framer-motion";
import { Search, ShieldAlert, Sparkles } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export function Hero() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  function go(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length >= 3) navigate({ to: "/lookup", search: { q } });
  }
  return (
    <section className="relative overflow-hidden pt-40 pb-24 noise">
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-x-0 top-0 h-[600px] radial-glow opacity-70" />

      <div className="relative mx-auto max-w-6xl px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <span><span className="font-mono text-primary">12,481</span> scams reported this week</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-6 text-balance text-5xl md:text-7xl lg:text-8xl font-display leading-[0.95] tracking-tight"
        >
          Verify <em className="text-primary not-italic">before</em>
          <br /> you send money.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mx-auto mt-6 max-w-xl text-balance text-base md:text-lg text-muted-foreground"
        >
          The first place Nigerians check before a payment. Search any phone, account,
          website, or handle against millions of community-verified scam reports.
        </motion.p>

        {/* Search bar */}
        <motion.div
          id="verify"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-10 max-w-2xl"
        >
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-primary/40 via-accent/40 to-primary/40 opacity-60 blur-xl" />
          <form onSubmit={go} className="relative flex items-center gap-2 rounded-2xl border border-border bg-surface/80 p-2 backdrop-blur-xl shadow-glow">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-background/60">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent px-1 py-2 font-mono text-base md:text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
              placeholder="Phone, account, URL or @handle"
            />
            <button type="submit" className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 transition">
              <Sparkles className="h-4 w-4" /> Verify
            </button>
          </form>

          {/* Live result card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.1 }}
            className="relative mt-4 overflow-hidden rounded-2xl border border-danger/30 bg-surface/80 p-4 text-left backdrop-blur"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-danger to-transparent" />
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-danger/15 ring-1 ring-danger/40">
                <ShieldAlert className="h-5 w-5 text-danger" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-sm">+234 803 412 88••</p>
                  <span className="rounded-full bg-danger/15 px-2 py-0.5 text-xs font-medium text-danger ring-1 ring-danger/30">High risk · 94</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  <span className="text-foreground font-medium">37 reports</span> · Marketplace fraud, fake POS alerts. Active in Lagos & Abuja.
                </p>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>Last report 2h ago</span>
                  <span>•</span>
                  <span className="font-mono">₦4.2M lost</span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Quick stats strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-border bg-border"
        >
          {[
            { v: "2.1M+", l: "Reports indexed" },
            { v: "184k", l: "Scammers flagged" },
            { v: "₦9.4B", l: "Losses prevented" },
            { v: "36", l: "States covered" },
          ].map((s) => (
            <div key={s.l} className="bg-background px-6 py-5 text-left">
              <div className="font-display text-3xl tracking-tight text-foreground">{s.v}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
