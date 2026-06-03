import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Bento } from "@/components/Bento";
import { Steps } from "@/components/Steps";
import { Trends } from "@/components/Trends";
import { CTA, Footer } from "@/components/CTA";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScamShield NG — Verify before you pay" },
      { name: "description", content: "Nigeria's community-powered scam intelligence network. Verify phone numbers, accounts, websites and handles before sending money." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <Nav />
      <Hero />
      <Marquee />
      <Bento />
      <Steps />
      <Trends />
      <CTA />
      <Footer />
    </main>
  );
}