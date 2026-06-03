import { motion } from "framer-motion";

const data = [12, 18, 22, 19, 28, 34, 31, 42, 38, 51, 48, 62, 58, 71, 84, 78, 92, 88, 104, 121];

export function Trends() {
  const max = Math.max(...data);
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${100 - (v / max) * 100}`).join(" ");
  const area = `0,100 ${points} 100,100`;

  return (
    <section id="trends" className="relative mx-auto max-w-6xl px-4 py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">// Trends</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl tracking-tight text-balance">
            Patterns emerge before victims do.
          </h2>
          <p className="mt-5 text-muted-foreground max-w-md">
            Our intelligence layer surfaces emerging scam clusters days before they
            become national headlines. Stay one report ahead.
          </p>
          <div className="mt-8 flex flex-wrap gap-2 font-mono text-xs">
            {["#POSAlerts", "#FakeRecruiters", "#CryptoRecovery", "#RentalFraud", "#ImpersonationBots"].map((t) => (
              <span key={t} className="rounded-full border border-border bg-surface px-3 py-1 text-muted-foreground hover:text-primary hover:border-primary/40 transition">{t}</span>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative overflow-hidden rounded-3xl border border-border bg-surface/60 p-6 backdrop-blur"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Daily reports · last 20 days</span>
            <span className="font-mono text-primary">+218%</span>
          </div>
          <div className="relative mt-6 h-64">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.86 0.20 150)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="oklch(0.86 0.20 150)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.polygon
                points={area}
                fill="url(#area)"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.5 }}
              />
              <motion.polyline
                points={points}
                fill="none"
                stroke="oklch(0.86 0.20 150)"
                strokeWidth="0.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
              />
            </svg>
            {/* baseline ticks */}
            <div className="absolute inset-x-0 bottom-0 flex justify-between font-mono text-[10px] text-muted-foreground/60">
              <span>Mar 14</span><span>Mar 21</span><span>Mar 28</span><span>Apr 02</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
