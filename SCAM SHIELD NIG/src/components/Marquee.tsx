import { AlertTriangle } from "lucide-react";

const items = [
  "0803-412-88•• flagged for POS fraud · Lagos",
  "@quickloans_ng impersonating FairMoney · 18 reports",
  "GTB acct 0234•••891 linked to crypto scam · ₦2.1M lost",
  "shop-konga-deals.ng phishing domain · blocked",
  "+234 901 332 •• fake recruiter · Abuja",
  "@palmpay_support_help impersonation · 41 reports",
  "9PSB acct 8810•••442 marketplace fraud · Ibadan",
  "investmoore.africa Ponzi pattern detected",
];

export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y border-border bg-surface/40 py-3">
      <div className="absolute left-0 top-0 z-10 h-full w-32 bg-gradient-to-r from-background to-transparent" />
      <div className="absolute right-0 top-0 z-10 h-full w-32 bg-gradient-to-l from-background to-transparent" />
      <div className="flex w-max animate-marquee gap-10 font-mono text-xs text-muted-foreground">
        {[...items, ...items].map((i, idx) => (
          <span key={idx} className="flex shrink-0 items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-warn" />
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}