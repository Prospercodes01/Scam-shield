import { motion } from "framer-motion";
import { Shield, LogOut, User as UserIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";

export function Nav() {
  const { user, signOut } = useAuth();
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 inset-x-0 z-50"
    >
      <div className="mx-auto mt-4 max-w-6xl px-4">
        <div className="flex items-center justify-between rounded-full border border-border/60 bg-background/60 px-4 py-2 backdrop-blur-xl">
          <Link to="/" className="flex items-center gap-2">
            <div className="relative grid h-8 w-8 place-items-center rounded-lg bg-primary/15 ring-1 ring-primary/40">
              <Shield className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-semibold tracking-tight">ScamShield <span className="text-primary">NG</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#verify" className="hover:text-foreground transition">Verify</a>
            <Link to="/feed" className="hover:text-foreground transition">Feed</Link>
            <a href="#intelligence" className="hover:text-foreground transition">Intelligence</a>
            <a href="#trends" className="hover:text-foreground transition">Trends</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/report" className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition shadow-glow">
                  Report
                </Link>
                <button
                  onClick={() => signOut()}
                  className="hidden sm:inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
                <div className="hidden sm:grid h-8 w-8 place-items-center rounded-full bg-surface ring-1 ring-border">
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                </div>
              </>
            ) : (
              <>
                <Link to="/auth" className="hidden sm:inline text-sm text-muted-foreground hover:text-foreground transition">
                  Sign in
                </Link>
                <Link to="/auth" className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition shadow-glow">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
