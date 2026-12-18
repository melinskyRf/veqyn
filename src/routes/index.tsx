import { createFileRoute, Link } from "@tanstack/react-router";
import { redirectToDiscordLogin, getDiscordUser } from "@/lib/discord-auth";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentUser } from "@/integrations/supabase/auth.functions";
import { motion, useScroll, useTransform, AnimatePresence, LayoutGroup } from "framer-motion";
import { 
  Zap, 
  User, 
  Settings, 
  Smartphone, 
  Bell, 
  Activity,
  Search,
  AlertTriangle,
  Layout,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ChevronDown,
  Play,
  BarChart3,
  Box,
  PieChart,
  Grid,
  Sparkles,
  Monitor
} from "lucide-react";
import { 
  FaGithub as Github, 
  FaTwitter as Twitter, 
  FaLinkedin as Linkedin 
} from "react-icons/fa";
import { useEffect, useState, useRef, useMemo, Suspense } from "react";
import { cn } from "@/lib/utils";
import { Languages } from "lucide-react";

declare global {
  namespace React.JSX {
    interface IntrinsicElements {
      'spline-viewer': any;
    }
  }
}

// --- Configuration & Data ---

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing", hasDropdown: true },
];

const FEATURES = [
  {
    icon: Monitor,
    title: "Kernel Optimization",
    desc: "Direct low-level system tuning for maximum performance stability."
  },
  {
    icon: Activity,
    title: "Real-time Metrics",
    desc: "Live monitoring of CPU, RAM, and Disk throughput with microsecond precision."
  },
  {
    icon: Box,
    title: "Process Management",
    desc: "Intelligent background task prioritization to eliminate stuttering."
  },
  {
    icon: Zap,
    title: "AI-Driven Tuning",
    desc: "Self-learning algorithms that adapt to your specific usage patterns."
  }
];

const COMPARISON = [
  { feature: "System Latency", basic: "8.5ms", pro: "1.2ms" },
  { feature: "RAM Usage Efficiency", basic: "Standard", pro: "+45% Optimization" },
  { feature: "L3 Cache Utilization", basic: "Passive", pro: "Active Tuning" },
  { feature: "Process Prioritization", basic: "OS Default", pro: "Dynamic AI" },
  { feature: "Kernel Stability", basic: "Standard", pro: "Enhanced" },
];

const PRICING_PLANS = [
  {
    name: "Invitational",
    price: "Exclusive",
    description: "Access only for selected users and partners.",
    features: [
      "Advanced optimization tools",
      "Priority performance tuning",
      "Full system diagnostics",
      "Exclusive community access",
      "Web and mobile integration"
    ],
    buttonText: "Choose Plan",
    popular: false
  },
  {
    name: "Weekly",
    price: "$4,99/w",
    description: "Perfect for a quick performance boost and short-term optimization needs.",
    features: [
      "Full optimization toolkit",
      "Real-time monitoring",
      "Weekly performance report",
      "Standard support",
      "Access to all basic features"
    ],
    buttonText: "Choose Plan",
    popular: false
  },
  {
    name: "Monthly",
    price: "$14,99/m",
    description: "Comprehensive management for ongoing system health and peak performance.",
    features: [
      "Unlimited system optimization",
      "Advanced real-time analytics",
      "Priority 24/7 support",
      "Custom performance profiles",
      "Early access to new features"
    ],
    buttonText: "Choose Plan",
    popular: true
  }
];

// --- Sub-components ---

function InteractiveNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: { x: number; y: number; vx: number; vy: number; radius: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    const init = () => {
      particles = [];
      const particleCount = Math.floor((canvas.width * canvas.height) / 10000);
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          radius: Math.random() * 2.5 + 1.5,
        });
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]!;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(142, 164, 255, 0.6)";
        ctx.fill();

        // Draw dynamic connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]!;
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 180) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            
            // Pulsing effect for the lines
            const pulse = Math.sin(time * 0.005 + dist * 0.05) * 0.5 + 0.5;
            ctx.strokeStyle = `rgba(142, 164, 255, ${0.2 * (1 - dist / 180) * pulse})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      
      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-10 pointer-events-none opacity-60" />;
}

function WaitingListForm({ t, lang }: { t: any, lang: 'en' | 'pt' }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'exists' | 'invalid'>('idle');
  const [lastSubmissionTime, setLastSubmissionTime] = useState(0);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Spam protection: rate limiting (5 seconds)
    const now = Date.now();
    if (now - lastSubmissionTime < 5000) {
      return;
    }

    // Basic validation
    if (!email || status === 'loading') return;
    
    // Robust email validation
    if (!validateEmail(email)) {
      setStatus('invalid');
      return;
    }

    setStatus('loading');
    setLastSubmissionTime(now);
    
    try {
      const { error } = await supabase
        .from('waiting_list')
        .insert([{ email: email.trim().toLowerCase() }]);

      if (error) {
        if (error.code === '23505') {
          setStatus('exists');
        } else {
          console.error("Error joining waiting list:", error);
          setStatus('error');
        }
      } else {
        setStatus('success');
        setEmail("");
      }
    } catch (err) {
      console.error("Submission error:", err);
      setStatus('error');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mt-12">
      <AnimatePresence mode="wait">
        {status === 'success' || status === 'exists' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-400 text-center flex items-center justify-center gap-3"
          >
            <CheckCircle2 size={20} />
            <span className="font-bold text-sm tracking-tight">
              {status === 'success' ? t.thanksForJoining : t.alreadyJoined}
            </span>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000" />
            <div className={cn(
              "relative flex items-center gap-2 p-1.5 rounded-2xl glass-thick border transition-colors",
              status === 'invalid' ? "border-red-500/50" : "border-white/10 focus-within:border-primary/40"
            )}>
              <input
                type="email"
                required
                placeholder={t.emailPlaceholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'invalid') setStatus('idle');
                }}
                className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm text-white placeholder:text-white/20"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="px-6 py-2 rounded-xl bg-primary text-black font-bold text-xs hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(142,164,255,0.3)] disabled:opacity-50 disabled:hover:scale-100"
              >
                {status === 'loading' ? '...' : t.notifyMe}
              </button>
            </div>
            {(status === 'error' || status === 'invalid') && (
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-[10px] text-red-400 mt-2 text-center font-bold uppercase tracking-widest"
              >
                {status === 'invalid' ? (lang === 'en' ? 'Invalid email address' : 'E-mail inválido') : t.errorJoining}
              </motion.p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

interface DemoVideo {
  id: number;
  title: string;
  desc: string;
  url: string;
  youtube: string;
  stats: Record<string, string>;
}

const DEMO_VIDEOS: DemoVideo[] = [
  {
    id: 1,
    title: "Kernel System Architecture",
    desc: "Direct low-level system tuning for maximum performance stability.",
    url: "https://assets.mixkit.co/videos/preview/mixkit-abstract-digital-technology-network-connection-40081-large.mp4",
    youtube: "https://youtube.com/watch?v=demo1",
    stats: { fps: "144", latency: "1.2ms", cpu: "12%" }
  },
  {
    id: 2,
    title: "AI-Driven Optimization",
    desc: "Self-learning algorithms that adapt to your specific usage patterns.",
    url: "https://assets.mixkit.co/videos/preview/mixkit-circuit-board-animation-1552-large.mp4",
    youtube: "https://youtube.com/watch?v=demo2",
    stats: { fps: "165", latency: "0.8ms", cpu: "15%" }
  },
  {
    id: 3,
    title: "Real-time Neural Analysis",
    desc: "Live monitoring of CPU, RAM, and Disk throughput with microsecond precision.",
    url: "https://assets.mixkit.co/videos/preview/mixkit-technological-digital-background-with-lines-and-dots-12248-large.mp4",
    youtube: "https://youtube.com/watch?v=demo3",
    stats: { fps: "240", latency: "0.5ms", cpu: "8%" }
  }
];

function DashboardPreview({ t, lang }: { t: any, lang: 'en' | 'pt' }) {
  const [activeIndex, setActiveIndex] = useState(1); // Default to middle video
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const handlePrev = () => {
    if (selectedId !== null) return;
    setActiveIndex((prev) => (prev === 0 ? DEMO_VIDEOS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (selectedId !== null) return;
    setActiveIndex((prev) => (prev === DEMO_VIDEOS.length - 1 ? 0 : prev + 1));
  };

  const handleVideoClick = (index: number) => {
    const video = DEMO_VIDEOS[index];
    if (!video) return;

    if (index !== activeIndex) {
      setActiveIndex(index);
      return;
    }
    setSelectedId(selectedId === video.id ? null : video.id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: [0.21, 0.45, 0.32, 0.9] }}
      viewport={{ once: true }}
      className="relative z-20 w-full max-w-7xl mx-auto px-6 py-24 -mt-32 overflow-visible"
    >
      {/* Backdrop for selected state */}
      <AnimatePresence>
        {selectedId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[55] cursor-zoom-out"
          />
        )}
      </AnimatePresence>

      <div className={cn(
        "relative h-[450px] md:h-[600px] w-full flex items-center justify-center transition-all duration-700 perspective-[2000px]",
        selectedId ? "z-60" : ""
      )}>
        <LayoutGroup>
          {DEMO_VIDEOS.map((video, index) => {
            const isActive = index === activeIndex;
            const isSelected = selectedId === video.id;
            
            // Safe index calculation for side videos
            const prevIndex = activeIndex === 0 ? DEMO_VIDEOS.length - 1 : activeIndex - 1;
            const nextIndex = activeIndex === DEMO_VIDEOS.length - 1 ? 0 : activeIndex + 1;
            
            const isLeft = index === prevIndex;
            const isRight = index === nextIndex;
            
            let position = "0";
            let rotate = "0deg";
            let scale = 0.8;
            let zIndex = 10;
            let opacity = 0.4;
            let blur = "blur(8px)";
            
            if (isActive) {
              position = "0";
              scale = isSelected ? 1.2 : 1;
              zIndex = isSelected ? 70 : 30;
              opacity = 1;
              blur = "blur(0px)";
            } else if (isLeft) {
              position = isSelected ? "-100%" : "-35%";
              rotate = isSelected ? "0deg" : "15deg";
              zIndex = 20;
              opacity = isSelected ? 0 : 0.6;
            } else if (isRight) {
              position = isSelected ? "100%" : "35%";
              rotate = isSelected ? "0deg" : "-15deg";
              zIndex = 20;
              opacity = isSelected ? 0 : 0.6;
            }

            return (
              <motion.div
                key={video.id}
                layout
                onClick={() => handleVideoClick(index)}
                initial={false}
                animate={{
                  x: position,
                  rotateY: rotate,
                  scale: scale,
                  zIndex: zIndex,
                  opacity: opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 25
                }}
                className={cn(
                  "absolute w-[80%] md:w-[60%] aspect-video rounded-3xl overflow-hidden glass-thick border border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.6)] cursor-pointer preserve-3d group glass-reflection",
                  isActive ? "shadow-[0_0_80px_rgba(142,164,255,0.2)]" : "hover:opacity-80 grayscale-[0.5] hover:grayscale-0",
                  isSelected ? "cursor-zoom-out" : ""
                )}
              >
                {/* Liquid Pulse Wave when active/selected */}
                {isActive && (
                  <motion.div 
                    layoutId={`pulse-${video.id}`}
                    className="liquid-pulse-wave"
                    animate={{ 
                      scale: isSelected ? [1, 1.2, 1] : 1,
                      opacity: isSelected ? [0.15, 0.4, 0.15] : 0.15
                    }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  />
                )}

                <div className="absolute inset-0 z-10 bg-gradient-to-b from-transparent via-transparent to-black/60 pointer-events-none" />
                
                {/* Video */}
                <video 
                  autoPlay 
                  muted 
                  loop 
                  playsInline
                  style={{ filter: isSelected ? "none" : blur }}
                  className="w-full h-full object-cover transition-[filter] duration-700 will-change-transform animate-video-drift"
                >
                  <source src={video.url} type="video/mp4" />
                </video>

                {/* Technical Scan Animation when selected */}
                {isSelected && (
                  <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
                    <div className="w-full h-[2px] bg-primary/40 animate-scan shadow-[0_0_15px_rgba(142,164,255,0.5)]" />
                  </div>
                )}

                {/* Floating Stats - Reveal on Select */}
                <AnimatePresence>
                  {isSelected && (
                    <>
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="absolute top-6 left-6 z-30 flex flex-col gap-2"
                      >
                        {Object.entries(video.stats).map(([key, val], i) => (
                          <div key={key} className="glass-widget px-3 py-1.5 rounded-lg flex items-center gap-3 border border-white/5">
                            <span className="text-[9px] font-bold text-primary uppercase tracking-tighter">{key}</span>
                            <span className="text-xs font-mono text-white/90">{val as string}</span>
                          </div>
                        ))}
                      </motion.div>
                      
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="absolute top-6 right-6 z-30"
                      >
                        <div className="glass-widget size-10 rounded-full flex items-center justify-center text-primary border border-primary/20">
                          <Activity size={16} className="animate-pulse" />
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

                {/* Info Overlay */}
                <AnimatePresence>
                  {(isActive || isSelected) && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className={cn(
                        "absolute bottom-0 left-0 right-0 p-8 z-20 flex flex-col md:flex-row justify-between items-end md:items-center gap-4 transition-all duration-500",
                        isSelected ? "bg-black/40 backdrop-blur-md border-t border-white/5" : ""
                      )}
                    >
                      <div className="max-w-md">
                        <motion.h3 layoutId={`title-${video.id}`} className="text-xl font-bold text-white mb-2">
                          {lang === 'en' ? video.title : (
                            video.title === 'Kernel System Architecture' ? 'Arquitetura de Kernel' :
                            video.title === 'AI-Driven Optimization' ? 'Otimização via IA' : 'Análise Neural Real-time'
                          )}
                        </motion.h3>
                        <motion.p layoutId={`desc-${video.id}`} className="text-xs text-white/60 leading-relaxed">
                          {lang === 'en' ? video.desc : (
                            video.desc.includes('low-level') ? 'Ajuste direto em baixo nível para máxima estabilidade.' :
                            video.desc.includes('Self-learning') ? 'Algoritmos que se adaptam aos seus padrões de uso.' : 'Monitoramento ao vivo com precisão de microssegundos.'
                          )}
                        </motion.p>
                      </div>
                      
                      <a 
                        href={video.youtube}
                        target="_blank" 
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-2 px-6 py-2.5 glass-interactive text-white rounded-xl text-xs font-bold shadow-[0_10px_20px_rgba(0,0,0,0.2)] gloss-shine whitespace-nowrap"
                      >
                        <Monitor size={14} />
                        {lang === 'en' ? 'Watch Full Demo' : 'Ver Demo Completa'}
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Reflection effect */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none opacity-30" />
              </motion.div>
            );
          })}
        </LayoutGroup>

        {/* Navigation Arrows */}
        <div className={cn(
          "absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 z-40 pointer-events-none transition-opacity duration-300",
          selectedId ? "opacity-0 invisible" : "opacity-100"
        )}>
          <button 
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="size-12 rounded-full glass-interactive flex items-center justify-center text-white pointer-events-auto border border-white/10 hover:bg-primary/20 transition-all"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="size-12 rounded-full glass-interactive flex items-center justify-center text-white pointer-events-auto border border-white/10 hover:bg-primary/20 transition-all"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function SiteLoader({ lang }: { lang: 'en' | 'pt' }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(20px)', transition: { duration: 1.2, ease: [0.23, 1, 0.32, 1] } }}
      className="fixed inset-0 z-[999] bg-[#02040C] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* macOS style dynamic background wallpaper */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] size-[80vw] rounded-full bg-primary/10 blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] size-[70vw] rounded-full bg-primary/5 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative flex flex-col items-center">
        {/* macOS Style Glass Container */}
        <motion.div 
          className="relative mb-12"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
        >
          {/* Main Logo Card */}
          <div className="size-32 rounded-[2.5rem] glass-thick flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50" />
            <Sparkles className="text-white size-14 relative z-10 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
          </div>
        </motion.div>

        {/* Brand Typography */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-white mb-2">
            VEQYN
          </h2>
          <div className="text-[11px] font-medium text-white/30 uppercase tracking-[0.3em]">
            Optimization Studio
          </div>
        </motion.div>

        {/* macOS Style Progress Bar */}
        <div className="w-64 flex flex-col items-center gap-4">
          <div className="w-full h-[6px] bg-white/5 rounded-full overflow-hidden backdrop-blur-sm border border-white/5 relative">
            <motion.div 
              className="h-full bg-white relative shadow-[0_0_15px_rgba(255,255,255,0.4)]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "linear", duration: 0.1 }}
            />
          </div>
          
          <div className="flex justify-center w-full">
            <motion.div 
              className="text-[10px] font-medium text-white/40 tracking-wide"
              animate={{ opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {lang === 'en' ? 'System Loading' : 'Carregando Sistema'}...
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer macOS Hint */}
      <div className="absolute bottom-12 flex flex-col items-center opacity-20 pointer-events-none font-mono text-[9px] text-white tracking-widest uppercase">
        <div>Security Layer 1.0.4 - Initialized</div>
      </div>
    </motion.div>
  );
}

function FeaturesComparisonSection({ lang }: { lang: 'en' | 'pt' }) {
  return (
    <section id="features" className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-32">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass-interactive p-8 rounded-[2rem] group gloss-shine"
            >
              <div className="size-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(142,164,255,0.2)]">
                <feature.icon className="text-primary" size={28} />
              </div>
              <h3 className="text-lg font-bold text-white mb-3 tracking-tight glow-bottom pb-2 inline-block">
                {lang === 'en' ? feature.title : (
                  feature.title === 'Kernel Optimization' ? 'Otimização de Kernel' :
                  feature.title === 'Real-time Metrics' ? 'Métricas em Tempo Real' :
                  feature.title === 'Process Management' ? 'Gestão de Processos' : 'Ajuste via IA'
                )}
              </h3>
              <p className="text-sm text-secondary-foreground opacity-70 leading-relaxed mt-2">
                {lang === 'en' ? feature.desc : (
                  feature.desc.includes('low-level') ? 'Ajuste direto do sistema em baixo nível para máxima estabilidade.' :
                  feature.desc.includes('monitoring') ? 'Monitoramento ao vivo de CPU, RAM e Disco com precisão de microssegundos.' :
                  feature.desc.includes('background') ? 'Priorização inteligente de tarefas para eliminar travamentos.' : 'Algoritmos de aprendizado que se adaptam aos seus padrões de uso.'
                )}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">
              {lang === 'en' ? 'Performance Comparison' : 'Comparativo de Desempenho'}
            </h2>
            <p className="text-secondary-foreground opacity-60">
              {lang === 'en' ? 'See how VEQYN stacks up against standard setups.' : 'Veja como o VEQYN se compara a configurações padrão.'}
            </p>
          </div>

          <div className="glass-thick rounded-[2.5rem] border border-white/10 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5">
                  <th className="p-6 text-xs font-bold text-white uppercase tracking-widest">{lang === 'en' ? 'Metric' : 'Métrica'}</th>
                  <th className="p-6 text-xs font-bold text-secondary-foreground uppercase tracking-widest text-center">{lang === 'en' ? 'Without VEQYN' : 'Sem VEQYN'}</th>
                  <th className="p-6 text-xs font-bold text-primary uppercase tracking-widest text-center">{lang === 'en' ? 'With VEQYN' : 'Com VEQYN'}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/[0.01] transition-colors">
                    <td className="p-6 text-sm text-white font-medium">
                      {lang === 'en' ? row.feature : (
                        row.feature === 'System Latency' ? 'Latência do Sistema' :
                        row.feature === 'RAM Usage Efficiency' ? 'Eficiência de RAM' :
                        row.feature === 'L3 Cache Utilization' ? 'Uso de Cache L3' :
                        row.feature === 'Process Prioritization' ? 'Priorização de Processos' : 'Estabilidade do Kernel'
                      )}
                    </td>
                    <td className="p-6 text-center text-sm text-secondary-foreground font-mono">
                      {row.basic}
                    </td>
                    <td className="p-6 text-center text-sm text-primary font-bold font-mono">
                      {row.pro}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function PricingSection({ onHover, t, lang }: { onHover: (hovering: boolean) => void, t: any, lang: 'en' | 'pt' }) {
  return (
    <section id="pricing" className="relative py-32 px-6 overflow-hidden">
      {/* Background Text Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] select-none pointer-events-none z-0">
        <h2 className="text-[12rem] md:text-[20rem] font-bold text-primary/5 tracking-tighter uppercase leading-none opacity-20">
          Pricing
        </h2>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-center gap-2 mb-6"
          >
            <div className="h-px w-8 bg-primary/30" />
            <span className="text-[11px] font-bold text-primary uppercase tracking-[0.2em]">VEQYN</span>
            <div className="h-px w-8 bg-primary/30" />
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-10 tracking-tight">{t.simplePricing}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {PRICING_PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className={cn(
                "glass-interactive p-10 rounded-[2.5rem] flex flex-col border transition-all duration-500 group gloss-shine",
                plan.popular 
                  ? "border-primary/50 bg-[#05070A]/90 shadow-[0_0_80px_rgba(142,164,255,0.15)] ring-1 ring-primary/20 scale-105" 
                  : "border-white/10"
              )}
            >
              <div className="mb-8">
                <span className="text-sm font-medium text-secondary-foreground opacity-60 mb-2 block">
                  {lang === 'en' ? plan.name : (plan.name === 'Weekly' ? 'Semanal' : plan.name === 'Monthly' ? 'Mensal' : 'Exclusivo')}
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-bold text-white tracking-tight">
                    {lang === 'pt' && plan.price !== "Exclusive" ? 'R$ ' : ''}
                    {lang === 'pt'
                        ? (plan.price === '$4,99/w' ? '24,90' : plan.price === '$14,99/m' ? '74,90' : (plan.price === 'Exclusive' ? 'Exclusivo' : 'Grátis'))
                        : plan.price.split('/')[0]}
                  </span>
                    {plan.price !== "Exclusive" && (
                      <span className="text-sm text-secondary-foreground opacity-60 font-medium">
                        /{plan.price.includes('/w') ? (lang === 'en' ? 'w' : 'sem') : (lang === 'en' ? 'm' : 'mês')}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-[13px] text-secondary-foreground leading-relaxed mb-8 opacity-70 min-h-[40px]">
                  {lang === 'en' ? plan.description : (
                    plan.description.includes('selected') ? 'Acesso exclusivo apenas para usuários selecionados e parceiros.' : 
                    plan.description.includes('boost') ? 'Perfeito para um aumento rápido de desempenho e necessidades de otimização de curto prazo.' : 
                    'Gerenciamento abrangente para a saúde contínua do sistema e desempenho máximo.'
                  )}
                </p>

              <div className="space-y-4 mb-10 flex-1">
                {plan.features.map((feature, j) => (
                  <div key={j} className="flex items-start gap-3 group">
                    <div className="size-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:border-primary/50 transition-colors">
                      <CheckCircle2 size={12} className="text-primary" />
                    </div>
                    <span className="text-[12px] text-secondary-foreground leading-snug group-hover:text-white transition-colors">
                      {lang === 'en' ? feature : (
                        feature.includes('Advanced optimization') ? 'Ferramentas de otimização avançadas' :
                        feature.includes('Priority performance') ? 'Ajuste de desempenho prioritário' :
                        feature.includes('diagnostics') ? 'Diagnóstico completo do sistema' :
                        feature.includes('community access') ? 'Acesso exclusivo à comunidade' :
                        feature.includes('integration') ? 'Integração web e móvel' :
                        feature.includes('toolkit') ? 'Conjunto completo de ferramentas de otimização' :
                        feature.includes('monitoring') ? 'Monitoramento em tempo real' :
                        feature.includes('Weekly performance') ? 'Relatório de desempenho semanal' :
                        feature.includes('Standard support') ? 'Suporte padrão' :
                        feature.includes('basic features') ? 'Acesso a todos os recursos básicos' :
                        feature.includes('Unlimited system') ? 'Otimização de sistema ilimitada' :
                        feature.includes('analytics') ? 'Análise avançada em tempo real' :
                        feature.includes('Priority 24/7') ? 'Suporte prioritário 24/7' :
                        feature.includes('Custom performance') ? 'Perfis de desempenho personalizados' :
                        feature.includes('Early access') ? 'Acesso antecipado a novos recursos' : feature
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <a 
                onClick={() => redirectToDiscordLogin("/dashboard")}
                role="button"
                tabIndex={0}
                onMouseEnter={() => onHover(true)}
                onMouseLeave={() => onHover(false)}
                className={cn(
                  "w-full py-4 rounded-full font-bold text-sm transition-all active:scale-95 pointer-events-auto block text-center shadow-[0_10px_30px_rgba(0,0,0,0.3)]",
                  plan.popular 
                    ? "bg-primary text-black hover:scale-105" 
                    : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
                )}
              >
                {t.choosePlan}
              </a>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Background Accents */}
      <div className="absolute bottom-0 left-0 w-full h-[600px] pointer-events-none z-[-1]">
        <div className="absolute bottom-[-20%] left-[10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[160px] opacity-40" />
        <div className="absolute bottom-[-10%] right-[15%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] opacity-30" />
      </div>
    </section>
  );
}

// --- Main Route ---

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VEQYN | System Optimization & Performance" },
      { name: "description", content: "A minimal AI-powered system that transforms complex workflows into clear, glowing, effortless structures." },
    ],
  }),
  component: Index,
});

function Index() {
  const [isLoading, setIsLoading] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [discordUser, setDiscordUser] = useState<ReturnType<typeof getDiscordUser>>(null);

  useEffect(() => {
    setDiscordUser(getDiscordUser());
  }, []);
  
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [isVeqynOSOpen, setIsVeqynOSOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'pt'>('en');

  useEffect(() => {
    // Faster loader for better UX
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('neone_lang');
    if (saved === 'pt' || saved === 'en') {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('neone_lang', lang);
  }, [lang]);

  const t = useMemo(() => ({
    features: lang === 'en' ? 'Features' : 'Recursos',
    pricing: lang === 'en' ? 'Pricing' : 'Preços',
    signIn: lang === 'en' ? 'Sign in' : 'Entrar',
    getStarted: lang === 'en' ? 'Get Started' : 'Começar',
    earlyAccess: lang === 'en' ? 'Early Access Beta' : 'Beta de Acesso Antecipado',
    heroTitle: lang === 'en' ? 'Optimize Your System With' : 'Otimize seu Sistema com',
    heroDesc: lang === 'en' ? 'A cutting-edge optimization system that transforms complex performance data into clear, actionable insights — helping your machine run faster.' : 'Um sistema de otimização de ponta que transforma dados complexos de desempenho em insights claros e acionáveis — ajudando sua máquina a rodar mais rápido.',
    watchDemo: lang === 'en' ? 'Watch Demo' : 'Ver Demo',
    simplePricing: lang === 'en' ? 'Simple, transparent pricing.' : 'Preços simples e transparentes.',
    monthly: lang === 'en' ? 'Monthly' : 'Mensal',
    weekly: lang === 'en' ? 'Weekly' : 'Semanal',
    choosePlan: lang === 'en' ? 'Choose Plan' : 'Escolher Plano',
    sign_out: lang === 'en' ? 'Sign out' : 'Sair',
    dashboards: lang === 'en' ? 'Dashboards' : 'Painéis',
    search: lang === 'en' ? 'Search' : 'Buscar',
    orderList: lang === 'en' ? 'Order List' : 'Lista de Pedidos',
    notifications: lang === 'en' ? 'Notifications' : 'Notificações',
    recently: lang === 'en' ? 'Recently' : 'Recentes',
    overview: lang === 'en' ? 'Overview' : 'Visão Geral',
    projects: lang === 'en' ? 'Projects' : 'Projetos',
    favorites: lang === 'en' ? 'Favorites' : 'Favoritos',
    productsTitle: lang === 'en' ? 'VEQYN Games' : 'VEQYN Games',
    productsDesc: lang === 'en' ? 'A powerful ecosystem designed to elevate your gaming performance to extreme levels.' : 'Um ecossistema poderoso projetado para elevar sua performance em jogos a níveis extremos.',
    comingSoonNote: lang === 'en' ? 'NOTE: Several game optimization modules are currently in development and will be released in the upcoming global update.' : 'NOTA: Diversos módulos de otimização para jogos estão atualmente em desenvolvimento e serão lançados na próxima atualização global.',
    notifyMe: lang === 'en' ? 'Notify Me' : 'Quero ser avisado',
    emailPlaceholder: lang === 'en' ? 'Enter your email' : 'Digite seu e-mail',
    joinWaitingList: lang === 'en' ? 'Join Waiting List' : 'Entrar na Lista de Espera',
    thanksForJoining: lang === 'en' ? 'Thanks for joining!' : 'Obrigado por participar!',
    alreadyJoined: lang === 'en' ? 'You are already on the list.' : 'Você já está na lista.',
    errorJoining: lang === 'en' ? 'Something went wrong.' : 'Algo deu errado.',
  }), [lang]);

  useEffect(() => {
    getCurrentUser().then(setUser);
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    const handlePointerDown = (e: PointerEvent) => {
      const ripple = document.createElement("div");
      ripple.className = "fixed pointer-events-none z-[100] rounded-full border border-primary/50 bg-primary/20";
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      ripple.style.width = "10px";
      ripple.style.height = "10px";
      ripple.style.transform = "translate(-50%, -50%)";
      document.body.appendChild(ripple);

      const animation = ripple.animate([
        { width: "0px", height: "0px", opacity: 0.8 },
        { width: "100px", height: "100px", opacity: 0 }
      ], {
        duration: 600,
        easing: "ease-out"
      });

      animation.onfinish = () => ripple.remove();
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <SiteLoader key="loader" lang={lang} />
      ) : (
        <>
        <AnimatePresence>
          {isVeqynOSOpen && (
            <motion.div
              initial={{ scale: 0, opacity: 0, x: -100, y: 0, originX: 0, originY: 0.5 }}
              animate={{ scale: 1, opacity: 1, x: 0, y: 0 }}
              exit={{ scale: 0, opacity: 0, x: -100, y: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-24 top-1/2 -translate-y-1/2 w-[80vw] h-[80vh] z-[200] bg-[#090A0F]/95 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 flex flex-col overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)]"
            >
              {/* macOS Style Top Bar */}
              <div className="h-8 w-full bg-white/5 backdrop-blur-md flex items-center px-4 justify-between border-b border-white/5">
                <div className="flex items-center gap-4">
                  <Sparkles size={14} className="text-primary" />
                  <span className="text-[11px] font-bold text-white/80 uppercase tracking-widest">VEQYN OS</span>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 opacity-60">
                    <Zap size={12} className="text-white" />
                    <Activity size={12} className="text-white" />
                    <span className="text-[10px] font-mono text-white">12:44 PM</span>
                  </div>
                </div>
              </div>

              {/* Main OS Content */}
              <div className="flex-1 relative p-12 overflow-y-auto overflow-x-hidden custom-scrollbar">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-start min-h-full">
                  {/* Text Section / Documentation */}
                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-widest">
                      {lang === 'en' ? 'System Documentation' : 'Documentação do Sistema'}
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-6 leading-[1.1]">
                      VEQYN <span className="text-primary">Documentation</span>
                    </h2>
                    
                    <div className="space-y-8 pr-4">
                      <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-3">01. Kernel Architecture & Micro-Scheduling</h3>
                        <p className="text-sm text-white/60 leading-relaxed">
                          {lang === 'en' 
                            ? "VEQYN OS utilizes a proprietary hybrid kernel designed for micro-latency task execution. By bypassing traditional OS scheduling layers, it achieves direct hardware communication, eliminating context-switch overhead that plagues standard environments."
                            : "O VEQYN OS utiliza um kernel híbrido proprietário projetado para execução de tarefas com micro-latência. Ao ignorar as camadas tradicionais de agendamento do SO, ele alcança comunicação direta com o hardware, eliminando o overhead de troca de contexto que assombra ambientes padrão."}
                        </p>
                      </section>

                      <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-3">02. Neural Resource Guard (NRG)</h3>
                        <p className="text-sm text-white/60 leading-relaxed">
                          {lang === 'en'
                            ? "Our NRG network constantly monitors system interrupts and background telemetry. It uses predictive modeling to anticipate I/O bursts, ensuring your primary workspace receives 99.9% of allocated compute cycles even during heavy background updates."
                            : "Nossa rede NRG monitora constantemente interrupções de sistema e telemetria de fundo. Ela usa modelagem preditiva para antecipar picos de E/S, garantindo que seu espaço de trabalho principal receba 99,9% dos ciclos de processamento alocados, mesmo durante atualizações pesadas em segundo plano."}
                        </p>
                      </section>

                      <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-3">03. Zero-Latency Graphics Pipeline</h3>
                        <p className="text-sm text-white/60 leading-relaxed">
                          {lang === 'en'
                            ? "A specialized rendering engine that bypasses standard DWM/Compositor bottlenecks. VEQYN OS delivers frames directly to the display buffer, resulting in a perceived input latency reduction of up to 75% compared to Windows or macOS."
                            : "Um motor de renderização especializado que ignora os gargalos padrão do DWM/Compositor. O VEQYN OS entrega frames diretamente ao buffer de exibição, resultando em uma redução de latência de entrada percebida de até 75% em comparação com Windows ou macOS."}
                        </p>
                      </section>

                      <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-3">04. Integrated AI Studio</h3>
                        <p className="text-sm text-white/60 leading-relaxed">
                          {lang === 'en'
                            ? "VEQYN OS includes native hooks for AI model acceleration. Run local LLMs and diffusion models with optimized VRAM management, automatically shifting priorities between workspace tasks and creative generation."
                            : "O VEQYN OS inclui hooks nativos para aceleração de modelos de IA. Execute LLMs locais e modelos de difusão com gerenciamento de VRAM otimizado, alternando automaticamente as prioridades entre tarefas de trabalho e geração criativa."}
                        </p>
                      </section>

                      <section className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle size={14} className="text-primary" />
                          <h4 className="text-[10px] font-bold text-white uppercase tracking-widest">
                            {lang === 'en' ? 'Availability Status' : 'Status de Disponibilidade'}
                          </h4>
                        </div>
                        <p className="text-xs text-white/80 font-medium">
                          {lang === 'en' 
                            ? "VEQYN OS is currently in private Alpha. Public beta access is coming soon. Sign up for the waiting list or join our Discord."
                            : "O VEQYN OS está atualmente em Alpha privado. O acesso ao beta público estará disponível em breve. Inscreva-se na lista de espera ou entre no nosso Discord."}
                        </p>
                      </section>
                    </div>

                    <div className="mt-12 flex items-center gap-6 pb-20">
                      <div className="px-8 py-3 rounded-xl font-bold text-sm bg-white/5 border border-white/10 text-white/40 cursor-not-allowed">
                        {lang === 'en' ? 'Coming Soon' : 'Em Breve'}
                      </div>
                      <button className="text-sm font-bold text-white/40 hover:text-white transition-colors">
                        {lang === 'en' ? 'Technical Whitepaper' : 'Whitepaper Técnico'}
                      </button>
                    </div>

                  </motion.div>

                  {/* Visual Representation */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="relative"
                  >
                    <div className="glass-thick rounded-[2.5rem] border border-white/10 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] aspect-square md:aspect-auto md:h-[500px] flex flex-col bg-[#05060A]/80">
                      <div className="h-10 bg-white/5 border-b border-white/10 flex items-center px-6 justify-between">
                        <div className="flex gap-1.5">
                          <div className="size-2.5 rounded-full bg-red-500/20 border border-red-500/40" />
                          <div className="size-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/40" />
                          <div className="size-2.5 rounded-full bg-green-500/20 border border-green-500/40" />
                        </div>
                        <div className="text-[9px] font-mono text-white/20 tracking-tighter">veqyn_system_monitor</div>
                        <div className="size-4" />
                      </div>
                      
                      <div className="flex-1 overflow-y-auto custom-scrollbar p-8 flex flex-col gap-8">
                        {/* Status Grid */}
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { label: "CPU CORE", value: "2.4%", trend: "stable" },
                            { label: "NEURAL LINK", value: "ACTIVE", trend: "up" },
                            { label: "RAM FLOW", value: "1.2 GB", trend: "stable" },
                            { label: "IO SPEED", value: "12 GB/s", trend: "up" },
                            { label: "L3 CACHE", value: "98.2%", trend: "stable" },
                            { label: "THREADS", value: "128", trend: "up" }
                          ].map((stat, i) => (
                            <div key={i} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col gap-1 relative overflow-hidden group">
                              <div className="absolute top-0 right-0 w-16 h-1 bg-primary/20" />
                              <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">{stat.label}</span>
                              <div className="flex items-baseline gap-2">
                                <span className="text-xl font-mono text-white tracking-tight">{stat.value}</span>
                                <span className={cn("text-[8px] font-bold uppercase", stat.trend === 'up' ? "text-green-400" : "text-primary")}>
                                  {stat.trend === 'up' ? "↑" : "⟷"}
                                </span>
                              </div>
                              <div className="mt-2 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-primary/40 w-[65%]" />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Additional Metrics Panel (Expanding the view) */}
                        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col gap-4">
                          <span className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em]">Extended Telemetry</span>
                          <div className="space-y-3">
                            {[
                              { label: "Process Isolation", value: "Enabled", color: "text-green-400" },
                              { label: "Zero-Latency Buffer", value: "0.08ms", color: "text-primary" },
                              { label: "Kernel Hooks", value: "Locked", color: "text-white/60" }
                            ].map((item, i) => (
                              <div key={i} className="flex justify-between items-center text-[10px] font-mono border-b border-white/5 pb-2">
                                <span className="text-white/40">{item.label}</span>
                                <span className={item.color}>{item.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Animated Waveform Mockup */}
                        <div className="flex items-end gap-1 px-2 relative min-h-[120px]">
                          <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none opacity-20">
                            {[0, 1, 2, 3].map(i => (
                              <div key={i} className="w-full h-px bg-white/20" />
                            ))}
                          </div>
                          {Array.from({ length: 32 }).map((_, i) => (
                            <div
                              key={i}
                              style={{ 
                                height: 30 + (Math.sin(i * 0.5) * 20 + 40) + "px"
                              }}
                              className="flex-1 bg-gradient-to-t from-primary/20 via-primary/60 to-primary rounded-t-sm opacity-60"
                            />
                          ))}
                        </div>

                        {/* Network Throughput Graph */}
                        <div className="h-24 w-full bg-white/[0.01] border border-white/5 rounded-xl p-4 flex flex-col gap-2 overflow-hidden shrink-0">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-bold text-white/20 uppercase tracking-[0.2em]">Network Throughput</span>
                            <span className="text-[10px] font-mono text-primary">842 Mbps</span>
                          </div>
                          <div className="flex-1 flex items-center gap-[2px]">
                            {Array.from({ length: 60 }).map((_, i) => (
                              <div
                                key={i}
                                style={{ transform: `scaleY(${0.2 + (Math.cos(i * 0.2) * 0.4 + 0.4)})` }}
                                className="flex-1 h-full bg-primary/30 origin-bottom"
                              />
                            ))}
                          </div>
                        </div>

                        {/* Terminal Hint */}
                        <div className="mt-auto font-mono text-[10px] text-primary/60 border-t border-white/5 pt-6 flex items-center justify-between shrink-0">
                          <div className="flex items-center gap-2">
                            <span className="animate-pulse">{">"}</span>
                            <span>system ready. waiting for input...</span>
                          </div>
                          <div className="flex gap-4 opacity-40">
                            <span>UPTIME: 14D 2H</span>
                            <span>TEMP: 42°C</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute -top-10 -right-10 size-40 bg-primary/20 blur-[80px] rounded-full pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 size-40 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
                  </motion.div>
                </div>

                {/* Close Button Inside Container */}
                <motion.button
                  onClick={() => setIsVeqynOSOpen(false)}
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  className="absolute top-8 right-8 size-12 rounded-full glass-thick border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all z-30"
                >
                  <ChevronDown size={24} />
                </motion.button>
              </div>

              {/* Background Arc Reflected from Landing */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120%] h-[30%] bg-primary/5 blur-[120px] rounded-[50%] pointer-events-none" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Products Panel - Now matching OS style */}
        <AnimatePresence>
          {isProductsOpen && (
            <motion.div
              initial={{ scale: 0, opacity: 0, x: -100, y: 0, originX: 0, originY: 0.5 }}
              animate={{ scale: 1, opacity: 1, x: 0, y: 0 }}
              exit={{ scale: 0, opacity: 0, x: -100, y: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-24 top-1/2 -translate-y-1/2 w-[80vw] h-[80vh] z-[200] bg-[#090A0F]/95 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 flex flex-col overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)]"
            >
              {/* macOS Style Top Bar */}
              <div className="h-8 w-full bg-white/5 backdrop-blur-md flex items-center px-4 justify-between border-b border-white/5 shrink-0">
                <div className="flex items-center gap-4">
                  <PieChart size={14} className="text-primary" />
                  <span className="text-[11px] font-bold text-white/80 uppercase tracking-widest">{t.productsTitle}</span>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 opacity-60">
                    <Grid size={12} className="text-white" />
                    <Sparkles size={12} className="text-white" />
                    <span className="text-[10px] font-mono text-white uppercase">{lang === 'en' ? 'Gaming' : 'Jogos'}</span>
                  </div>
                </div>
              </div>

              {/* Main Products Content */}
              <div className="flex-1 relative p-12 overflow-y-auto overflow-x-hidden custom-scrollbar">
                <div className="max-w-6xl mx-auto flex flex-col items-center justify-center min-h-full py-12">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-center mb-16 relative"
                  >
                    <div className="absolute inset-0 bg-primary/20 blur-[120px] -z-10" />
                    <div className="mb-8 inline-flex items-center gap-2 px-6 py-2 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary uppercase tracking-[0.4em] animate-pulse">
                      {lang === 'en' ? 'Coming Soon' : 'Em Breve'}
                    </div>
                    
                    <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-8">
                      {lang === 'en' ? 'COMMING SOON' : 'EM BREVE'} <br />
                      <span className="text-primary italic">{lang === 'en' ? 'GAMES' : 'OS GAMES'}</span>
                    </h2>
                    
                    <p className="text-xl md:text-2xl text-white/40 max-w-2xl mx-auto font-medium leading-relaxed">
                      {t.productsDesc}
                    </p>
                  </motion.div>

                  {/* Grid of Products in OS documentation style */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full mt-8">
                    {[
                      { title: "VEQYN Booster", desc: "Extreme FPS optimization engine.", icon: Zap },
                      { title: "VEQYN Latency", desc: "Zero-lag network stabilization.", icon: Activity },
                      { title: "VEQYN Visuals", desc: "Clarity & motion blur enhancement.", icon: PieChart },
                      { title: "VEQYN Audio", desc: "Spatial awareness & sound tuning.", icon: Bell },
                      { title: "VEQYN Macro", desc: "Input response & click prediction.", icon: Grid },
                      { title: "VEQYN Stream", desc: "No-impact encoding & broadcasting.", icon: Sparkles }
                    ].map((product, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.05 }}
                        className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col gap-4 group hover:bg-white/[0.05] transition-all hover:border-primary/20"
                      >
                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
                          <product.icon size={20} />
                        </div>
                        <div>
                          <h4 className="text-white font-bold tracking-tight">{product.title}</h4>
                          <p className="text-xs text-white/40 leading-relaxed mt-1">{product.desc}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Note Section like OS Documentation */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-20 w-full p-8 rounded-3xl bg-primary/5 border border-primary/20 relative overflow-hidden text-center"
                  >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
                    <div className="flex flex-col items-center gap-4">
                      <div className="size-12 rounded-full glass-thick flex items-center justify-center text-primary border border-primary/20">
                        <AlertTriangle size={24} />
                      </div>
                      <div className="max-w-xl">
                        <h4 className="text-lg font-bold text-white mb-2 uppercase tracking-widest italic">{lang === 'en' ? 'Important Note' : 'Nota Importante'}</h4>
                        <p className="text-white/60 text-sm leading-relaxed italic">{t.comingSoonNote}</p>
                      </div>
                    </div>
                    
                    <WaitingListForm t={t} lang={lang} />
                  </motion.div>
                </div>
              </div>

              {/* Close Button Inside Container */}
              <motion.button
                onClick={() => setIsProductsOpen(false)}
                whileHover={{ scale: 1.1, rotate: 90 }}
                className="absolute top-10 right-10 size-12 rounded-full glass-thick border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all z-30"
              >
                <ChevronDown size={24} />
              </motion.button>
              
              {/* Background Arc */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120%] h-[30%] bg-primary/5 blur-[120px] rounded-[50%] pointer-events-none" />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          key="content"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 overflow-x-hidden cursor-none"
        >
          {/* Custom Cursor - High End Version */}
          <motion.div
            className="fixed top-0 left-0 size-8 rounded-full z-[100] pointer-events-none mix-blend-difference border border-white/30 flex items-center justify-center"
            animate={{
              x: mousePos.x - 16,
              y: mousePos.y - 16,
              scale: isHovering ? 2 : 1,
              backgroundColor: isHovering ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0)",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25, mass: 0.5 }}
          >
            <motion.div 
              className="size-1 bg-white rounded-full"
              animate={{ 
                scale: isHovering ? 0 : 1,
                opacity: isHovering ? 0 : 1
              }}
            />
            {/* Inner ring for hover */}
            <motion.div 
              className="absolute inset-2 border border-primary rounded-full"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ 
                opacity: isHovering ? 1 : 0,
                scale: isHovering ? 1 : 0.5,
                rotate: isHovering ? 90 : 0
              }}
              transition={{ duration: 0.4 }}
            />
            {/* Spinning crosshair for hover */}
            {isHovering && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="absolute w-full h-[1px] bg-primary/30 scale-x-[0.3]" />
                <div className="absolute h-full w-[1px] bg-primary/30 scale-y-[0.3]" />
              </motion.div>
            )}
          </motion.div>
          <motion.div
            className="fixed top-0 left-0 size-2 bg-primary rounded-full z-[101] pointer-events-none shadow-[0_0_15px_rgba(142,164,255,0.8)]"
            animate={{
              x: mousePos.x - 4,
              y: mousePos.y - 4,
              scale: isHovering ? 1.5 : 1,
              backgroundColor: isHovering ? "#FFFFFF" : "#8EA4FF",
            }}
            transition={{ type: "spring", stiffness: 1000, damping: 50, mass: 0.1 }}
          />

          <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden flex items-center justify-center">
            <div className="w-full h-full scale-[1.2] opacity-80 pointer-events-auto">
              <spline-viewer 
                url="https://prod.spline.design/fGTND0n9mv7yl289/scene.splinecode" 
                style={{ width: '100%', height: '100%' }}
              />
            </div>
            {/* Overlay to ensure readability */}
            <div className="absolute inset-0 bg-background/20 backdrop-blur-[2px] pointer-events-none" />
          </div>
          
          {/* Side Navigation - Simplified to 2 specific buttons */}
          <div className="fixed left-6 top-1/2 -translate-y-1/2 z-[100] hidden xl:flex flex-col gap-4">
            {[
              { icon: Smartphone, label: "OS", active: isVeqynOSOpen, onClick: () => { setIsVeqynOSOpen(!isVeqynOSOpen); if(isProductsOpen) setIsProductsOpen(false); } },
              { icon: Layout, label: "Produtos", active: isProductsOpen, onClick: () => { setIsProductsOpen(!isProductsOpen); if(isVeqynOSOpen) setIsVeqynOSOpen(false); } },
            ].map((item, i) => (
              <motion.button
                key={i}
                onClick={item.onClick}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                className={cn(
                  "size-14 rounded-2xl glass-thick border border-white/10 flex items-center justify-center transition-all group relative overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)]",
                  item.active ? "shadow-[0_0_20px_rgba(142,164,255,0.3)] border-primary/30" : "hover:border-white/20"
                )}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                {item.active && (
                  <motion.div 
                    layoutId="active-nav-glow"
                    className="absolute inset-0 bg-primary/20 blur-xl"
                  />
                )}
                <div className="relative z-10 flex flex-col items-center gap-1">
                  <item.icon 
                    size={20} 
                    className={cn(
                      "transition-colors",
                      item.active ? "text-primary" : "text-white/40 group-hover:text-white"
                    )} 
                  />
                  <span className={cn(
                    "text-[8px] font-bold uppercase tracking-tighter",
                    item.active ? "text-white" : "text-white/20 group-hover:text-white/60"
                  )}>
                    {item.label}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>


          <InteractiveNetwork />
      <div className="fixed inset-0 z-[-1] tech-grid opacity-5 pointer-events-none" />

      {/* Hero Aura Overlay */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[80vw] h-[60vh] bg-primary/5 rounded-[50%] blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <div className="flex items-center gap-1.5 p-1.5 rounded-full glass shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 backdrop-blur-2xl pointer-events-auto">
          <div className="px-5 py-2 flex items-center gap-2 border-r border-white/10 mr-2">
            <Sparkles className="text-primary" size={18} />
            <span className="font-bold tracking-tighter text-white text-sm uppercase">VEQYN</span>
          </div>
          
          <div className="flex items-center gap-1 px-2">
            {[
              { href: "#features", label: t.features, icon: Grid },
              { href: "#pricing", label: t.pricing, icon: BarChart3 },
            ].map((item) => (
              <a 
                key={item.href}
                href={item.href} 
                className="flex flex-col items-center justify-center size-14 rounded-full text-secondary-foreground hover:text-white hover:bg-white/5 transition-all group"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                <item.icon size={18} className="group-hover:scale-110 transition-transform mb-0.5" />
                <span className="text-[9px] font-bold uppercase tracking-tighter opacity-60 group-hover:opacity-100 transition-opacity">{item.label}</span>
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1 pl-2 border-l border-white/10 ml-2">
            {discordUser ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 pr-4 pl-2 group"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                {discordUser.avatar ? (
                  <img
                    src={`https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png?size=64`}
                    alt={discordUser.username}
                    className="size-10 rounded-full border border-primary/30"
                  />
                ) : (
                  <div className="size-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                    <User size={18} className="text-primary" />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-white leading-none truncate max-w-[80px]">
                    {discordUser.global_name || discordUser.username}
                  </span>
                  <span className="text-[8px] text-secondary-foreground group-hover:text-white transition-colors mt-0.5 uppercase tracking-widest font-bold">
                    {lang === 'en' ? 'Dashboard' : 'Painel'}
                  </span>
                </div>
              </Link>
            ) : (
              <a 
                onClick={() => redirectToDiscordLogin("/dashboard")}
                role="button"
                tabIndex={0}
                className="flex flex-col items-center justify-center size-14 rounded-full text-primary hover:text-white hover:bg-primary/10 transition-all group cursor-pointer"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                <User size={18} className="group-hover:scale-110 transition-transform mb-0.5" />
                <span className="text-[9px] font-bold uppercase tracking-tighter">{t.signIn}</span>
              </a>
            )}
            
            <button
              onClick={() => setLang(l => l === 'en' ? 'pt' : 'en')}
              className="flex flex-col items-center justify-center size-14 rounded-full text-secondary-foreground hover:text-white hover:bg-white/5 transition-all group"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <Languages size={18} className="group-hover:scale-110 transition-transform mb-0.5" />
              <span className="text-[9px] font-bold uppercase tracking-tighter opacity-60 group-hover:opacity-100">{lang === 'en' ? 'EN' : 'PT'}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-44 pb-64 flex flex-col items-center justify-center text-center px-6">
        {/* The Glow Arc Effect from image-5.png */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[85%] w-[1400px] h-[700px] pointer-events-none z-0">
          {/* Main Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/30 via-primary/5 to-transparent blur-[140px] rounded-[50%]" />
          
          {/* Top Thin Arc Light */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-60" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90%] h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent blur-[6px] opacity-80" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40%] h-[1px] bg-white opacity-40 blur-[1px]" />

          {/* Vertical Light Rays */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-[300px] bg-gradient-to-b from-primary/40 to-transparent opacity-20 blur-[2px]" />
          <div className="absolute top-0 left-[30%] w-px h-[200px] bg-gradient-to-b from-primary/20 to-transparent opacity-10 blur-[2px]" />
          <div className="absolute top-0 left-[70%] w-px h-[200px] bg-gradient-to-b from-primary/20 to-transparent opacity-10 blur-[2px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10 flex flex-col items-center pointer-events-auto"
        >
          {/* Beta Badge */}
          <div className="mb-10 px-5 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-[11px] font-medium text-secondary-foreground flex items-center gap-2 backdrop-blur-md">
            <Sparkles size={12} className="text-primary" />
            <span>{t.earlyAccess}</span>
          </div>

          <h1 className="text-6xl md:text-[5.5rem] font-bold tracking-tight text-white mb-6 max-w-4xl leading-[1.05]">
            {t.heroTitle} <br />
            <span className="bg-gradient-to-b from-[#FFFFFF] via-[#E2E8FF] to-[#8EA4FF] bg-clip-text text-transparent">VEQYN</span>
          </h1>
          
          <p className="text-[15px] md:text-base text-secondary-foreground max-w-xl mx-auto mb-12 leading-relaxed opacity-60">
            {t.heroDesc}
          </p>

          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center justify-center gap-4">
              <a 
                onClick={() => redirectToDiscordLogin("/dashboard")}
                role="button"
                tabIndex={0}
                className="glass-interactive px-10 py-3.5 rounded-xl font-bold text-sm text-white shadow-[0_20px_40px_rgba(0,0,0,0.3)] pointer-events-auto block gloss-shine"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                {t.getStarted}
              </a>
              <a 
                onClick={() => redirectToDiscordLogin("/dashboard")}
                role="button"
                tabIndex={0}
                className="px-10 py-3.5 rounded-xl border border-white/10 text-white font-bold text-sm hover:bg-white/5 active:scale-95 transition-all pointer-events-auto block glass"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                {t.watchDemo}
              </a>
            </div>
            
            <a 
              href="https://any.run/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center gap-3 px-6 py-2.5 rounded-full bg-white/[0.03] border border-white/10 hover:border-primary/50 transition-all pointer-events-auto"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <div className="size-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(142,164,255,0.8)]" />
              <span className="text-[11px] font-bold text-white/60 group-hover:text-primary transition-colors uppercase tracking-[0.2em]">
                {lang === 'en' ? 'Live Sandbox Analysis' : 'Análise de Sandbox ao Vivo'}
              </span>
              <Activity size={12} className="text-white/20 group-hover:text-primary transition-colors" />
            </a>
          </div>
        </motion.div>
      </section>
      
      {/* Dashboard Preview Section */}
      <DashboardPreview t={t} lang={lang} />


      {/* Features & Comparison Section */}
      <FeaturesComparisonSection lang={lang} />

      {/* Pricing Section */}
      <PricingSection onHover={setIsHovering} t={t} lang={lang} />

      {/* Footer */}
      <footer className="py-24 px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-2 text-xl font-bold tracking-tighter text-white">
            <Sparkles className="text-primary" size={24} />
            VEQYN
          </div>
          <div className="flex justify-center gap-10 text-[13px] font-medium text-secondary-foreground">
            <a 
              href="#" 
              className="hover:text-white transition-colors"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              {t.features}
            </a>
            <a 
              href="#" 
              className="hover:text-white transition-colors"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              {t.pricing}
            </a>
            <a 
              href="#" 
              className="hover:text-white transition-colors"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              Twitter
            </a>
          </div>
          <div className="text-[11px] text-secondary-foreground opacity-30 uppercase tracking-[0.2em]">
            {lang === 'en' ? '© 2026 VEQYN Labs. Optimize your life.' : '© 2026 VEQYN Labs. Otimize sua vida.'}
          </div>
        </div>
      </footer>
        </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
