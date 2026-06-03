import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-[2rem] border border-border bg-surface/60 px-6 py-20 md:px-16 md:py-28 text-center noise"
      >
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="absolute inset-x-0 top-0 h-72 radial-glow" />
        <div className="relative">
          <h2 className="font-display text-5xl md:text-7xl tracking-tight text-balance">
            Don't be the next <em className="text-primary not-italic">₦2.1M</em> headline.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Join 140,000+ Nigerians who verify before they pay. Free forever for personal use.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a href="#verify" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-glow hover:opacity-90 transition">
              Start verifying free <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#" className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-6 py-3 text-sm font-medium hover:border-primary/40 transition">
              Read the manifesto
            </a>
          </div>
          <p className="mt-6 font-mono text-xs text-muted-foreground">No card required · Anonymous reports · Built in Lagos 🇳🇬</p>
        </div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground md:flex-row">
        <p>© 2026 ScamShield NG · The first place Nigerians check.</p>
        <div className="flex gap-5 font-mono">
          <a href="#" className="hover:text-foreground">Privacy</a>
          <a href="#" className="hover:text-foreground">Terms</a>
          <a href="#" className="hover:text-foreground">API</a>
          <a href="#" className="hover:text-foreground">Status</a>
        </div>
      </div>
    </footer>
  );
}
