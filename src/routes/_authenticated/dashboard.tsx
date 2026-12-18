import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  Gauge,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
  User,
  Zap,
} from "lucide-react";
import { clearDiscordUser, getDiscordUser, type DiscordUser } from "@/lib/discord-auth";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "VEQYN Console | Painel do Usuário" },
      { name: "description", content: "Painel privado VEQYN: sua conta Discord, licença, dispositivos e métricas de otimização." },
      { property: "og:title", content: "VEQYN Console | Painel do Usuário" },
      { property: "og:description", content: "Painel privado VEQYN: sua conta Discord, licença, dispositivos e métricas de otimização." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

/** Deterministic preview license key derived from the Discord ID. */
function buildLicenseKey(id: string) {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let seed = Math.abs(hash);
  const block = () => {
    let out = "";
    for (let i = 0; i < 4; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      out += alphabet[seed % alphabet.length];
    }
    return out;
  };
  return `VQ-${block()}-${block()}-${block()}`;
}

function useLang() {
  const [lang, setLang] = useState<"en" | "pt">("en");
  useEffect(() => {
    const saved = localStorage.getItem("neone_lang");
    if (saved === "pt" || saved === "en") setLang(saved);
  }, []);
  const changeLang = (next: "en" | "pt") => {
    setLang(next);
    localStorage.setItem("neone_lang", next);
  };
  return { lang, changeLang };
}

function DashboardPage() {
  const navigate = useNavigate();
  const { lang, changeLang } = useLang();
  const [user, setUser] = useState<DiscordUser | null>(null);
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setUser(getDiscordUser());
  }, []);

  const t = useMemo(
    () => ({
      back: lang === "pt" ? "Voltar ao site" : "Back to site",
      account: lang === "pt" ? "Conta" : "Account",
      overview: lang === "pt" ? "Visão geral da conta" : "Account overview",
      subtitle:
        lang === "pt"
          ? "Estas informações são vinculadas exclusivamente à sua conta Discord."
          : "This information is tied exclusively to your Discord account.",
      discordId: lang === "pt" ? "ID do Discord" : "Discord ID",
      username: lang === "pt" ? "Usuário" : "Username",
      status: "Status",
      active: lang === "pt" ? "Ativo" : "Active",
      plan: lang === "pt" ? "Plano" : "Plan",
      planValue: lang === "pt" ? "Acesso Antecipado" : "Early Access",
      member: lang === "pt" ? "Membro desde" : "Member since",
      license: lang === "pt" ? "Sua chave de licença" : "Your license key",
      licenseHint:
        lang === "pt"
          ? "Use esta chave para ativar o VEQYN no seu dispositivo. Nunca compartilhe com terceiros."
          : "Use this key to activate VEQYN on your device. Never share it with anyone.",
      reveal: lang === "pt" ? "Mostrar" : "Reveal",
      hide: lang === "pt" ? "Ocultar" : "Hide",
      copy: lang === "pt" ? "Copiar" : "Copy",
      copied: lang === "pt" ? "Copiado" : "Copied",
      devices: lang === "pt" ? "Dispositivos vinculados" : "Linked devices",
      devicesHint: lang === "pt" ? "1 de 2 slots utilizados" : "1 of 2 slots used",
      thisDevice: lang === "pt" ? "Este navegador" : "This browser",
      metrics: lang === "pt" ? "Suas métricas" : "Your metrics",
      boost: lang === "pt" ? "Ganho médio de FPS" : "Average FPS gain",
      latency: lang === "pt" ? "Latência reduzida" : "Latency reduced",
      ram: lang === "pt" ? "RAM liberada" : "RAM freed",
      sessions: lang === "pt" ? "Sessões otimizadas" : "Optimized sessions",
      soon: lang === "pt" ? "Em breve" : "Coming soon",
      soonText:
        lang === "pt"
          ? "Histórico completo de otimizações, perfis por jogo e sincronização em nuvem chegam na próxima atualização."
          : "Full optimization history, per-game profiles and cloud sync arrive in the next update.",
      signOut: lang === "pt" ? "Sair da conta" : "Sign out",
    }),
    [lang],
  );

  const licenseKey = user ? buildLicenseKey(user.id) : "";

  const signOut = () => {
    clearDiscordUser();
    navigate({ to: "/", replace: true });
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(licenseKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const stats = [
    { icon: Gauge, label: t.boost, value: "+38%" },
    { icon: Zap, label: t.latency, value: "-21ms" },
    { icon: Cpu, label: t.ram, value: "2.4 GB" },
    { icon: Activity, label: t.sessions, value: "17" },
  ];

  return (
    <div className="min-h-screen bg-[#02040C] text-white font-sans relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-primary/20 rounded-full blur-[160px] opacity-25" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12 space-y-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-secondary-foreground opacity-60 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft size={14} />
            {t.back}
          </Link>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1">
              {(["en", "pt"] as const).map((code) => (
                <button
                  key={code}
                  onClick={() => changeLang(code)}
                  aria-label={code === "en" ? "English" : "Português"}
                  className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
                    lang === code
                      ? "bg-white text-black"
                      : "text-secondary-foreground opacity-60 hover:opacity-100"
                  }`}
                >
                  {code === "en" ? "EN" : "PT"}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]">
              <ShieldCheck size={12} className="text-primary" />
              {t.account}
            </span>
          </div>
        </div>

        {/* Profile */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-thick rounded-3xl border border-white/10 p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {user?.avatar ? (
              <img
                src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=160`}
                alt={user.username}
                className="size-20 rounded-full border-4 border-primary/30 shadow-[0_0_30px_rgba(142,164,255,0.25)]"
              />
            ) : (
              <div className="size-20 rounded-full bg-primary/20 border-4 border-primary/30 flex items-center justify-center">
                <User size={32} className="text-primary" />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-2xl font-bold tracking-tight">
                {user?.global_name || user?.username || "—"}
              </h1>
              <p className="text-primary text-sm font-medium">@{user?.username ?? "—"}</p>
              <p className="mt-3 text-sm text-secondary-foreground opacity-60 leading-relaxed max-w-lg">
                {t.subtitle}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300 self-start">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {t.active}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: t.discordId, value: user?.id ?? "—" },
              { label: t.username, value: user?.username ?? "—" },
              { label: t.plan, value: t.planValue },
              { label: t.member, value: "2026" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                <p className="text-[9px] uppercase tracking-[0.2em] text-secondary-foreground opacity-40">
                  {item.label}
                </p>
                <p className="mt-2 font-mono text-xs truncate">{item.value}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* License */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-thick rounded-3xl border border-white/10 p-8"
        >
          <div className="flex items-center gap-2">
            <KeyRound size={16} className="text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-[0.2em]">{t.license}</h2>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 rounded-2xl border border-white/10 bg-black/40 px-5 py-4 font-mono text-sm tracking-[0.2em]">
              {revealed ? licenseKey : "VQ-••••-••••-••••"}
            </div>
            <button
              onClick={() => setRevealed((v) => !v)}
              className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/10 transition-colors"
            >
              {revealed ? t.hide : t.reveal}
            </button>
            <button
              onClick={copyKey}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black hover:bg-white/90 transition-colors active:scale-95"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? t.copied : t.copy}
            </button>
          </div>
          <p className="mt-4 text-xs text-secondary-foreground opacity-50 leading-relaxed">{t.licenseHint}</p>
        </motion.section>

        {/* Metrics */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {stats.map((s) => (
            <div key={s.label} className="glass-thick rounded-3xl border border-white/10 p-6">
              <s.icon size={18} className="text-primary" />
              <p className="mt-4 text-2xl font-black tracking-tight">{s.value}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-secondary-foreground opacity-50">
                {s.label}
              </p>
            </div>
          ))}
        </motion.section>

        {/* Devices */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-thick rounded-3xl border border-white/10 p-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MonitorSmartphone size={16} className="text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-[0.2em]">{t.devices}</h2>
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-secondary-foreground opacity-50">
              {t.devicesHint}
            </span>
          </div>

          <div className="mt-5 rounded-2xl border border-white/5 bg-white/[0.03] p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold">{t.thisDevice}</p>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-secondary-foreground opacity-40 mt-1">
                {typeof navigator !== "undefined" ? navigator.platform || "Web" : "Web"}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {t.active}
            </span>
          </div>
        </motion.section>

        {/* Soon */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-thick rounded-3xl border border-white/10 p-8"
        >
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-[0.2em]">{t.soon}</h2>
          </div>
          <p className="mt-4 text-sm text-secondary-foreground opacity-60 leading-relaxed max-w-2xl">
            {t.soonText}
          </p>
        </motion.section>

        <button
          onClick={signOut}
          className="w-full flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/10 transition-colors"
        >
          <LogOut size={14} />
          {t.signOut}
        </button>
      </div>
    </div>
  );
}
