import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background hero image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            "url('/assets/generated/aura-hero.dim_1400x600.jpg')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />

      {/* Gold accent lines */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-transparent to-gold" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-t from-transparent to-gold" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center gap-10 px-6 text-center max-w-md"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-gold" />
            <span className="text-xs tracking-[0.4em] uppercase text-gold font-medium">
              Personal Stylist
            </span>
            <Sparkles className="w-5 h-5 text-gold" />
          </div>
          <h1 className="font-display text-8xl font-bold tracking-tight text-foreground">
            AURA
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Your intelligent wardrobe, curated to perfection.
          </p>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 h-px bg-border" />
          <div className="w-1.5 h-1.5 rounded-full bg-gold" />
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Login */}
        <div className="flex flex-col items-center gap-4 w-full">
          <Button
            data-ocid="login.primary_button"
            onClick={() => login()}
            disabled={isLoggingIn}
            className="w-full bg-gold text-primary-foreground hover:bg-gold-light h-12 text-base font-semibold tracking-wide transition-all shadow-gold"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              "Enter the Wardrobe"
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            Powered by Internet Identity — secure, private, sovereign.
          </p>
        </div>

        {/* Feature pillars */}
        <div className="grid grid-cols-3 gap-4 w-full pt-4">
          {[
            { label: "Smart Drawers", desc: "AI-sorted wardrobe" },
            { label: "Style AI", desc: "Daily outfit engine" },
            { label: "Lookbook", desc: "Your style story" },
          ].map((f) => (
            <div
              key={f.label}
              className="flex flex-col items-center gap-1 p-3 rounded-lg bg-card/50 border border-border"
            >
              <span className="text-xs font-semibold text-gold">{f.label}</span>
              <span className="text-[11px] text-muted-foreground text-center">
                {f.desc}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Footer */}
      <p className="absolute bottom-6 text-xs text-muted-foreground z-10">
        © {new Date().getFullYear()}. Built with ♥ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="text-gold hover:underline"
        >
          caffeine.ai
        </a>
      </p>
    </div>
  );
}
