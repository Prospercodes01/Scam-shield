import { motion } from "framer-motion";
import { Activity, Bell, Map, Users, Brain, ScanLine } from "lucide-react";

function Card({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-3xl border border-border bg-surface/60 p-6 backdrop-blur ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function Bento() {
  return (
    <section id="intelligence" className="relative mx-auto max-w-6xl px-4 py-24">
      <div className="mb-12 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">// Intelligence layer</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl tracking-tight text-balance">
          Every signal, scored in real time.
        </h2>
        <p className="mt-4 text-muted-foreground">
          A risk engine that weighs report frequency, severity, recency and credibility — so a
          number you've never seen reads like one you have.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 auto-rows-[180px]">
        {/* Risk score gauge */}
        <Card className="md:col-span-3 md:row-span-2 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Brain className="h-4 w-4 text-primary" /> Risk Score Engine
          </div>
          <div className="relative mx-auto my-6 grid place-items-center">
            <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
              <circle cx="110" cy="110" r="90" stroke="oklch(0.28 0.02 235)" strokeWidth="14" fill="none" />
              <motion.circle
                cx="110" cy="110" r="90"
                stroke="url(#g)" strokeWidth="14" fill="none" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 90}
                initial={{ strokeDashoffset: 2 * Math.PI * 90 }}
                whileInView={{ strokeDashoffset: 2 * Math.PI * 90 * (1 - 0.94) }}
                viewport={{ once: true }}
                transition={{ duration: 2, ease: "easeOut" }}
              />
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="oklch(0.86 0.20 150)" />
                  <stop offset="100%" stopColor="oklch(0.78 0.18 200)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <div className="font-display text-6xl text-foreground">94</div>
              <div className="text-xs uppercase tracking-widest text-danger">High risk</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div><div className="font-mono text-primary">37</div><div className="text-muted-foreground">Reports</div></div>
            <div><div className="font-mono text-primary">2h</div><div className="text-muted-foreground">Last seen</div></div>
            <div><div className="font-mono text-primary">9</div><div className="text-muted-foreground">Categories</div></div>
          </div>
        </Card>

        {/* Live scan */}
        <Card className="md:col-span-3" delay={0.05}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ScanLine className="h-4 w-4 text-primary" /> Live verification
          </div>
          <div className="relative mt-4 overflow-hidden rounded-xl border border-border bg-background/60 p-4 font-mono text-xs">
            <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-primary/30 to-transparent animate-scan" />
            <p className="text-muted-foreground">$ scan @quickloans_ng</p>
            <p className="mt-1 text-primary">✓ Cross-checked 2,147,329 reports</p>
            <p className="text-warn">! Pattern match: impersonation cluster #418</p>
            <p className="text-danger">✗ High risk · 18 verified reports</p>
          </div>
        </Card>

        {/* Hotspots */}
        <Card className="md:col-span-3" delay={0.1}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Map className="h-4 w-4 text-primary" /> Scam hotspots · last 24h
          </div>
          <div className="mt-4 space-y-2.5">
            {[
              { c: "Lagos", v: 412, w: "100%" },
              { c: "Abuja", v: 318, w: "78%" },
              { c: "Port Harcourt", v: 184, w: "46%" },
              { c: "Ibadan", v: 142, w: "34%" },
            ].map((r) => (
              <div key={r.c} className="flex items-center gap-3 text-sm">
                <span className="w-28 text-muted-foreground">{r.c}</span>
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-background">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: r.w }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  />
                </div>
                <span className="w-10 text-right font-mono text-xs text-foreground">{r.v}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Alerts */}
        <Card className="md:col-span-2" delay={0.15}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Bell className="h-4 w-4 text-primary" /> Smart alerts
          </div>
          <p className="mt-3 text-2xl font-display leading-tight">Get warned the moment a contact you saved gets flagged.</p>
        </Card>

        {/* Community */}
        <Card className="md:col-span-2" delay={0.2}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Users className="h-4 w-4 text-primary" /> Verified by 140k+ Nigerians
          </div>
          <div className="mt-4 flex -space-x-2">
            {[150, 200, 80, 30, 280].map((h, i) => (
              <div key={i} className="h-10 w-10 rounded-full border-2 border-surface" style={{ background: `oklch(0.7 0.15 ${h})` }} />
            ))}
            <div className="grid h-10 w-10 place-items-center rounded-full border-2 border-surface bg-background text-xs font-mono">+140k</div>
          </div>
        </Card>

        {/* Trends */}
        <Card className="md:col-span-2" delay={0.25}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="h-4 w-4 text-primary" /> Trending scam types
          </div>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li className="flex justify-between"><span>Fake POS alerts</span><span className="font-mono text-danger">↑ 38%</span></li>
            <li className="flex justify-between"><span>Crypto recovery</span><span className="font-mono text-danger">↑ 24%</span></li>
            <li className="flex justify-between"><span>Job offer fraud</span><span className="font-mono text-warn">↑ 11%</span></li>
            <li className="flex justify-between"><span>Romance scams</span><span className="font-mono text-safe">↓ 6%</span></li>
          </ul>
        </Card>
      </div>
    </section>
  );
}
