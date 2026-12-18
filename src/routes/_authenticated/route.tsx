import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, ArrowLeft } from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { getDiscordUser, redirectToDiscordLogin, type DiscordUser } from "@/lib/discord-auth";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const [user, setUser] = useState<DiscordUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [lang, setLang] = useState<"en" | "pt">("en");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("neone_lang") : null;
    if (saved === "pt" || saved === "en") setLang(saved);
    setUser(getDiscordUser());
    setChecking(false);
  }, []);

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
            <h1 className="text-2xl font-bold tracking-tight">
              {lang === "pt" ? "Área privada" : "Private area"}
            </h1>
            <p className="text-sm text-secondary-foreground opacity-60 leading-relaxed">
              {lang === "pt"
                ? "Entre com sua conta Discord para acessar o painel VEQYN."
                : "Sign in with your Discord account to access the VEQYN console."}
            </p>
          </div>
          <button
            onClick={() => redirectToDiscordLogin("/dashboard")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-white/90 transition-colors active:scale-95"
          >
            <FaDiscord size={16} />
            {lang === "pt" ? "Entrar com Discord" : "Sign in with Discord"}
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-secondary-foreground opacity-60 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft size={14} />
            {lang === "pt" ? "Voltar ao site" : "Back to site"}
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
