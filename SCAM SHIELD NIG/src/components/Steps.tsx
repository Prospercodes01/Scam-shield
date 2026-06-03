import { motion } from "framer-motion";

const steps = [
  {
    n: "01",
    t: "Search anything suspicious",
    d: "Phone, bank account, website, email or social handle. Results in under a second.",
  },
  {
    n: "02",
    t: "See community-verified intel",
    d: "Risk score, report history, scam categories, recent activity and money lost.",
  },
  {
    n: "03",
    t: "Report. Protect. Repeat.",
    d: "Add your own report with evidence. Upvote real ones. Help the next person.",
  },
];

export function Steps() {
  return (
    <section id="community" className="relative border-y border-border bg-surface/30">
      <div className="mx-auto max-w-6xl px-4 py-24">
        <div className="mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">// How it works</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl tracking-tight max-w-2xl text-balance">
            Three steps between your money and a scammer.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden rounded-3xl border border-border bg-border">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              className="group relative bg-background p-8 md:p-10"
            >
              <div className="font-mono text-xs text-primary">{s.n}</div>
              <h3 className="mt-6 font-display text-2xl md:text-3xl leading-tight">{s.t}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{s.d}</p>
              <div className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-primary to-accent transition-all duration-700 group-hover:w-full" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
