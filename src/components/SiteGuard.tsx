import { useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Loader2, ShieldCheck } from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { getDiscordUser, redirectToDiscordLogin, type DiscordUser } from "@/lib/discord-auth";

/** Rotas que precisam ficar públicas para o fluxo de login funcionar. */
const PUBLIC_PATHS = ["/callback"];

export function SiteGuard({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [user, setUser] = useState<DiscordUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [lang, setLang] = useState<"en" | "pt">("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("neone_lang");
      if (saved === "pt" || saved === "en") setLang(saved);
      setUser(getDiscordUser());
    } catch {
      setUser(null);
    }
    setChecking(false);
  }, [pathname]);

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (isPublic) return <>{children}</>;

  if (checking) {
    return (
      <div className="min-h-screen bg-[#02040C] text-white flex flex-col items-center justify-center gap-4 font-sans">
        <Loader2 className="size-8 text-primary animate-spin" />
        <p className="text-[10px] uppercase tracking-[0.3em] text-secondary-foreground opacity-60">
          {lang === "pt" ? "Verificando sessão Discord" : "Verifying Discord session"}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#02040C] text-white flex flex-col items-center justify-center p-6 font-sans relative">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[140px] opacity-30" />
        </div>
        <div className="relative z-10 w-full max-w-md glass-thick rounded-3xl border border-white/10 p-8 text-center space-y-6">
          <ShieldCheck className="text-primary mx-auto" size={36} />
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">VEQYN</h1>
            <p className="text-sm text-secondary-foreground opacity-60 leading-relaxed">
              {lang === "pt"
                ? "Todo o site é privado. Entre com sua conta Discord para continuar."
                : "The entire site is private. Sign in with your Discord account to continue."}
            </p>
          </div>
          <button
            onClick={() => redirectToDiscordLogin(pathname)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-white/90 transition-colors active:scale-95"
          >
            <FaDiscord size={16} />
            {lang === "pt" ? "Entrar com Discord" : "Sign in with Discord"}
          </button>
          <button
            onClick={() => setLang(lang === "pt" ? "en" : "pt")}
            className="text-[10px] font-bold uppercase tracking-[0.25em] text-secondary-foreground opacity-50 hover:opacity-100 transition-opacity"
          >
            {lang === "pt" ? "English" : "Português"}
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
