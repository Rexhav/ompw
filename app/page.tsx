"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence, useInView } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// --- Custom Audio Synthesizer (Zero Assets Required) ---
class AudioEngine {
  private ctx: AudioContext | null = null;

  init() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
  }

  playSubClick() {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(90, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) {}
  }

  playExplosion() {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(60, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(20, this.ctx.currentTime + 0.5);
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(120, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.6);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.6);
    } catch (e) {}
  }

  playAscent() {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.4);
    } catch (e) {}
  }
}

const audio = new AudioEngine();

// --- Particle Simulation Engine ---
function useParticles(canvasRef: React.RefObject<HTMLCanvasElement | null>, active: boolean, intensityColor: string = "rgba(239, 68, 68, ") {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Array<{ x: number; y: number; r: number; vx: number; vy: number; alpha: number }> = [];
    for (let i = 0; i < 75; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        alpha: Math.random() * 0.6 + 0.1,
      });
    }

    const resize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = intensityColor + p.alpha + ")";
        ctx.fill();
      });
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [canvasRef, active, intensityColor]);
}

// --- Cinematic Text Reveal Component ---
function RevealText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <motion.span 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-10%" }}
      className={`inline-block ${className}`}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          variants={{
            hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
            visible: { opacity: 1, y: 0, filter: "blur(0px)" }
          }}
          transition={{ duration: 0.6, delay: i * 0.08, ease: [0.215, 0.61, 0.355, 1] }}
          className="inline-block mr-[0.25em]"
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

// --- Scroll Zoom Image Wrapper ---
function ScrollZoomImage({ src, alt }: { src: string; alt: string }) {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"]
  });
  
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.02, 0.95]);
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <div ref={targetRef} className="w-full h-auto max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl relative bg-black/10">
      <motion.img 
        style={{ scale, y }}
        src={src} 
        alt={alt} 
        className="w-full h-auto object-contain brightness-110 will-change-transform"
      />
    </div>
  );
}

export default function PremiumStorytellingExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const section1Canvas = useRef<HTMLCanvasElement>(null);
  const section4Canvas = useRef<HTMLCanvasElement>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [count, setCount] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [exploded, setExploded] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const { scrollYProgress } = useScroll({ target: containerRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // Modified background color progression: True seamless Black down to Pure Light White
  const dynamicBg = useTransform(
    scrollYProgress,
    [0, 0.3, 0.55, 0.8, 1],
    ["#000000", "#090611", "#15111f", "#f2edf7", "#ffffff"]
  );

  // Invert dynamic copy colors seamlessly as the background lightens up
  const dynamicTextColor = useTransform(
    scrollYProgress,
    [0, 0.45, 0.6, 1],
    ["#ffffff", "#ffffff", "#0e0e12", "#000000"]
  );

  const dynamicSubTextColor = useTransform(
    scrollYProgress,
    [0, 0.45, 0.6, 1],
    ["rgba(255,255,255,0.4)", "rgba(255,255,255,0.4)", "rgba(0,0,0,0.55)", "rgba(0,0,0,0.7)"]
  );

  const dynamicBorderColor = useTransform(
    scrollYProgress,
    [0, 0.45, 0.6, 1],
    ["rgba(255,255,255,0.06)", "rgba(255,255,255,0.06)", "rgba(0,0,0,0.09)", "rgba(0,0,0,0.15)"]
  );

  const dynamicCardBg = useTransform(
    scrollYProgress,
    [0, 0.45, 0.6, 1],
    ["rgba(255,255,255,0.02)", "rgba(255,255,255,0.02)", "rgba(0,0,0,0.015)", "rgba(0,0,0,0.03)"]
  );
  
  const neonGlow = useTransform(
    scrollYProgress,
    [0, 0.35, 0.7, 1],
    [
      "radial-gradient(circle, rgba(239,68,68,0.1) 0%, rgba(0,0,0,0) 70%)",
      "radial-gradient(circle, rgba(249,115,22,0.18) 0%, rgba(0,0,0,0) 70%)",
      "radial-gradient(circle, rgba(236,72,153,0.14) 0%, rgba(0,0,0,0) 75%)",
      "radial-gradient(circle, rgba(239,68,68,0.07) 0%, rgba(0,0,0,0) 80%)"
    ]
  );

  useParticles(section1Canvas, !isLoading, "rgba(239, 68, 68, ");
  useParticles(section4Canvas, true, "rgba(249, 115, 22, ");

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Audio trigger on scroll intervals
  useEffect(() => {
    let lastPercent = 0;
    const unsubs = scrollYProgress.on("change", (latest) => {
      const currentPercent = Math.floor(latest * 15);
      if (currentPercent !== lastPercent) {
        audio.playSubClick();
        lastPercent = currentPercent;
      }
    });
    return () => unsubs();
  }, [scrollYProgress]);

  // Loading Sequence
  useEffect(() => {
    if (!isLoading) return;
    const duration = 2200;
    const startTime = performance.now();

    const animateCount = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(ease * 100));
      if (progress < 1) {
        requestAnimationFrame(animateCount);
      } else {
        setTimeout(() => {
          setIsLoading(false);
          audio.playAscent();
        }, 200);
      }
    };
    requestAnimationFrame(animateCount);
  }, [isLoading]);

  // GSAP Scroll Triggers
  useEffect(() => {
    if (isLoading) return;

    gsap.fromTo(
      ".floating-logo",
      { opacity: 0.05, scale: 0.75, y: 50 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        stagger: 0.1,
        scrollTrigger: {
          trigger: ".reality-trigger",
          start: "top center",
          end: "bottom center",
          scrub: true,
        },
      }
    );
  }, [isLoading]);

  const triggerExplosion = () => {
    audio.playExplosion();
    setIsShaking(true);
    setExploded(true);
    setTimeout(() => setIsShaking(false), 600);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-[#000000] flex flex-col justify-between p-12 z-50 select-none">
        <div className="flex justify-between items-start w-full">
          <div>
            <div className="text-[10px] tracking-[0.3em] text-red-500 uppercase font-mono mb-2">系统初始化 // System Initializing</div>
            <div className="text-xs text-white/60 font-mono">PROJECT_SUNRISE // COOCAA QUANTUM ENGINE</div>
          </div>
          <div className="text-xs text-white/40 font-mono">2026 // AWWARDS WORKSPACE</div>
        </div>
        <div className="w-full flex flex-col items-start">
          <div className="text-sm font-mono text-white/30 mb-4 tracking-widest">PROPULSION STATUS // 推进状态</div>
          <div className="w-full h-[2px] bg-white/5 relative overflow-hidden mb-6">
            <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 transition-all duration-100" style={{ width: count + "%" }} />
          </div>
          <div className="text-[14vw] font-black tracking-tighter text-white leading-none font-sans flex items-baseline">
            {count.toString().padStart(3, "0")}
            <span className="text-[3vw] text-red-500 font-mono ml-4">%</span>
          </div>
        </div>
        <div className="text-[9px] tracking-widest text-white/20 uppercase font-mono">核心机密 // Strictly Confidential</div>
      </div>
    );
  }

  const baseClasses = "relative font-sans antialiased selection:bg-red-500 selection:text-white overflow-x-hidden transition-all duration-500 ease-out";
  const shakeClasses = isShaking ? "animate-[ping_0.07s_ease-in-out_infinite] scale-[1.015] overflow-hidden" : "";

  return (
    <motion.div 
      ref={containerRef} 
      style={{ backgroundColor: dynamicBg, color: dynamicTextColor }}
      className={`${baseClasses} ${shakeClasses}`}
    >
      
      {/* Film Grain Distortion Noise */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.025] bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E')]" />

      {/* Reactive Multi-Color Chromatic Light Spot */}
      <motion.div 
        className="fixed pointer-events-none z-0 w-[850px] h-[850px] rounded-full blur-[220px] opacity-35 transition-transform duration-300 ease-out"
        style={{
          left: mousePos.x - 425,
          top: mousePos.y - 425,
          background: neonGlow
        }}
      />

      {/* Global Sunrise Gradient Progress Indicator */}
      <motion.div className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 origin-left z-50" style={{ scaleX }} />

      {/* Fixed High Luxury Navigation Matrix */}
      <header className="fixed top-8 left-8 right-8 mix-blend-difference flex justify-between items-start z-40 select-none">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-sm font-black tracking-[0.3em] text-white uppercase">PROJECT SUNRISE // 旭日计划</h1>
          <p className="text-[9px] tracking-[0.2em] text-red-400 uppercase mt-1 font-mono">From Demand Capture to Demand Creation // 从需求捕获到需求创造</p>
        </motion.div>
        <div className="text-right hidden sm:block">
          <p className="text-xs font-mono text-white/90">COOCAA GLOBAL STRATEGY 2026</p>
          <p className="text-[10px] font-mono text-red-500 font-bold">高端品牌战略白皮书</p>
        </div>
      </header>

      {/* ========================================================
          SECTION 1: THE FINANCIAL WAKE-UP CALL (BLACK CORE)
         ======================================================== */}
      <section className="relative min-h-screen w-full flex flex-col justify-center items-center bg-black text-white px-6 overflow-hidden">
        <canvas ref={section1Canvas} className="absolute inset-0 pointer-events-none mix-blend-screen" />
        
        <div className="max-w-6xl w-full flex flex-col space-y-16 relative z-10">
          <div>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 0.5, y: 0 }}
              transition={{ duration: 1 }}
              viewport={{ once: true }}
              className="text-xs tracking-[0.4em] uppercase font-mono text-red-500 mb-6"
            >
              [ 阶段 01 // 财务真实现状审计 // Phase 01: Audit ]
            </motion.p>

            <motion.h2 
              initial={{ opacity: 0, filter: "blur(20px)", scale: 0.9 }}
              whileInView={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
              transition={{ duration: 1.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              viewport={{ once: true }}
              className="text-[13vw] sm:text-[11vw] font-black tracking-tighter leading-none bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-red-600 drop-shadow-[0_0_80px_rgba(239,68,68,0.25)]"
            >
              ₹48,00,000
            </motion.h2>
          </div>

          <div className="space-y-4 max-w-3xl self-start">
            <p className="text-4xl sm:text-6xl font-light tracking-tight text-white/90 uppercase">
              <RevealText text="spent. 已然耗尽。" />
            </p>
            <p className="text-3xl sm:text-5xl font-light tracking-tight text-white/40 italic font-serif">
              <RevealText text="and nobody remembers us. 但最终，没有任何人记住我们。" />
            </p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 0.4 }}
            transition={{ duration: 1.2, delay: 1.5 }}
            viewport={{ once: true }}
            className="border-t border-white/10 pt-6 mt-12 w-full flex flex-col sm:flex-row justify-between gap-4"
          >
            <p className="text-xl font-light tracking-wide text-red-400 font-sans">花了4800万卢比。但没人记住我们。这绝非偶然，而是策略性溃败。</p>
            <p className="text-xs font-mono text-white/50 self-end animate-bounce">[ 向下滚动以解构残忍现实 // SCROLL DOWN ]</p>
          </motion.div>
        </div>
      </section>

      {/* ========================================================
          SECTION 2: THE REALITY FLOW DIAGRAM & EXPLOSION
         ======================================================== */}
      <section className="relative min-h-screen w-full flex flex-col justify-center py-32 px-6 reality-trigger">
        <div className="max-w-6xl w-full mx-auto relative">
          
          <div className="mb-20">
            <motion.span style={{ color: dynamicTextColor }} className="text-[10px] tracking-[0.3em] font-mono block mb-3 uppercase">// 传统漏斗悖论矩阵 // PARADOX MATRIX</motion.span>
            <h3 className="text-4xl sm:text-6xl font-black tracking-tight max-w-4xl">
              <RevealText text="The Funnel Delusion" /> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-500 font-serif italic text-3xl sm:text-5xl">陷入存量内卷的站内机制</span>
            </h3>
          </div>

          <motion.div 
            style={{ borderColor: dynamicBorderColor }}
            className="relative min-h-[520px] w-full flex items-center justify-center py-12 rounded-3xl border bg-black/10 overflow-hidden backdrop-blur-md"
          >
            <AnimatePresence mode="wait">
              {!exploded ? (
                <motion.div 
                  key="funnel"
                  exit={{ opacity: 0, scale: 0.75, filter: "blur(20px)", rotateX: 15 }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                  className="w-full max-w-xl flex flex-col items-center space-y-5 px-4"
                >
                  <div className="text-center mb-2 text-xs font-mono text-red-400 tracking-wider">DEFENSIVE TRAFFIC CAPTURE // 被动流量捕获</div>
                  
                  {["01 / CAPTURE 需求捕获: Amazon Ads 亚马逊广告", "02 / ACTIONS 用户行为: Customer Search 用户主动搜索", "03 / ENGAGE 流量导入: Click 竞价点击"].map((step, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.15 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-4 flex justify-between items-center shadow-2xl cursor-pointer"
                    >
                      <span className="text-xs font-mono text-white/40">{step.split(":")[0]}</span>
                      <span className="text-sm tracking-widest font-bold text-red-400">{step.split(":")[1]}</span>
                    </motion.div>
                  ))}
                  
                  <div className="text-orange-500/40 text-xs font-mono animate-pulse">↓</div>
                  
                  <motion.div 
                    whileHover={{ scale: 1.03 }}
                    className="w-full bg-red-500/10 border border-red-500/30 rounded-xl p-5 flex justify-between items-center shadow-red-500/5 shadow-2xl"
                  >
                    <span className="text-xs font-mono text-red-400 font-bold">04 / ENDPOINT 终极转化</span>
                    <span className="text-sm tracking-widest font-black text-white">Conversion 最终购买</span>
                  </motion.div>

                  <motion.button 
                    onClick={triggerExplosion}
                    whileHover={{ scale: 1.06, boxShadow: "0_0_50px_rgba(239,68,68,0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    className="mt-8 px-8 py-4 rounded-full bg-gradient-to-r from-red-600 to-orange-600 text-white font-mono text-xs tracking-widest font-black transition-all shadow-[0_0_40px_rgba(239,68,68,0.3)]"
                  >
                    打破传统心智僵局 // CRUSH THIS LIMIT
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div 
                  key="exploded-view"
                  initial={{ opacity: 0, scale: 1.2, filter: "blur(10px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full flex flex-col items-center justify-center p-6 text-center space-y-12"
                >
                  <div className="max-w-3xl space-y-4">
                    <motion.span 
                      animate={{ scale: [1, 1.05, 1] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="inline-block px-4 py-1 rounded-full border border-red-500 bg-red-500/20 font-mono text-[10px] tracking-widest text-white font-bold mb-2"
                    >
                      思维破局 // DISRUPTION INTEGRATION
                    </motion.span>
                    <h4 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                      Consumers don&apos;t discover TVs on Amazon. <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-red-500 font-serif italic text-2xl sm:text-4xl">They compare. 消费者不会在亚马逊发现电视。他们只会比较。</span>
                    </h4>
                    <p className="text-sm font-light pt-2 max-w-2xl mx-auto font-sans leading-relaxed">
                      当我们在亚马逊疯狂内卷竞价排名时，消费者心中早就带着预设的品牌名单。我们没有在他们心智空白时定义价值，而是沦为货架上的被动白牌。
                    </p>
                  </div>

                  {/* Floating Landscape Logos */}
                  <div className="w-full max-w-4xl py-6 border-t border-white/10 mt-8">
                    <p className="text-[10px] font-mono text-red-400 tracking-[0.2em] mb-8 uppercase">COMPETITIVE RED OCEAN DOMINANCE // 竞品心智红海强权</p>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 items-center justify-items-center">
                      {["Samsung", "LG", "Sony", "Xiaomi", "TCL"].map((logo, idx) => (
                        <motion.div 
                          key={idx} 
                          whileHover={{ scale: 1.1, y: -8, borderColor: "rgba(239, 68, 68, 1)" }}
                          transition={{ type: "spring", stiffness: 300, damping: 15 }}
                          className="floating-logo px-6 py-4 bg-white/5 border border-red-500/20 rounded-xl w-full text-center text-sm font-black tracking-widest cursor-pointer shadow-lg select-none"
                        >
                          {logo}
                        </motion.div>
                      ))}
                    </div>
                    <motion.div 
                      initial={{ scale: 0.95 }}
                      whileInView={{ scale: 1 }}
                      className="mt-10 p-6 border border-dashed border-red-500/40 bg-red-950/20 rounded-xl max-w-lg mx-auto"
                    >
                      <span className="text-red-400 font-mono text-xs tracking-widest block font-black animate-pulse">⚠️ CRITICAL RISK // 致命心智盲区</span>
                      <p className="text-xs mt-1 font-sans">Coocaa（酷开）彻底在消费者的首选心智对齐矩阵中缺席。</p>
                    </motion.div>
                  </div>

                  <button onClick={() => { audio.playSubClick(); setExploded(false); }} className="text-xs font-mono text-red-400 hover:text-red-500 tracking-widest underline underline-offset-4">
                    重新审视旧有模型 // RE-EVALUATE FUNNEL
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ========================================================
          SECTION 3: CONSUMER INSIGHTS
         ======================================================== */}
      <section className="relative min-h-screen w-full py-32 px-6 flex flex-col justify-center">
        <div className="max-w-6xl w-full mx-auto">
          <div className="mb-24">
            <span className="text-[10px] tracking-[0.3em] font-mono text-orange-500 block mb-3 uppercase">// 用户心智源头探寻 // RAW EXPERIENTIAL VERIFICATION</span>
            <h3 className="text-4xl sm:text-6xl font-black tracking-tight">
              Where Intent is Born <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500 font-serif italic text-2xl sm:text-4xl">真实消费欲望源自何处？</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { en: "“I saw this somewhere.”", zh: "“我在某个前沿生活方式媒体上见过这个。”" },
              { en: "“My friend recommended it.”", zh: "“我追求科技感的朋友强烈推荐这个品牌。”" },
              { en: "“It looked premium.”", zh: "“在高级体验展区里，它看过去极具奢华品质感。”" },
              { en: "“I saw it in Cyber Hub.”", zh: "“我在 Cyber Hub 顶级商业核心区亲眼看过震撼视效。”" },
              { en: "“Celebrity used it.”", zh: "“有顶流数码意见领袖和明星先锋在重度使用。”" }
            ].map((quote, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: idx * 0.08, ease: "easeOut" }}
                viewport={{ once: true, margin: "-5%" }}
                style={{ borderColor: dynamicBorderColor, backgroundColor: dynamicCardBg }}
                whileHover={{ y: -10, scale: 1.02, borderColor: "rgba(249,115,22,0.5)", boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                className="p-8 border rounded-2xl flex flex-col justify-between min-h-[250px] group transition-all duration-300 cursor-pointer"
              >
                <div className="text-orange-500 font-mono text-xs font-bold">INSIGHT SOURCE 0{idx+1} // 消费决策因子</div>
                <div className="space-y-3 my-4">
                  <p className="text-xl font-bold tracking-tight">{quote.en}</p>
                  <motion.p                       
                    className="text-xs font-sans leading-relaxed"
                    style={{ color: dynamicSubTextColor }}
                  >
                    {quote.zh}
                  </motion.p>
                </div>
                <div className="h-[2px] bg-gradient-to-r from-orange-500 to-pink-500 w-8 group-hover:w-24 transition-all duration-300" />
              </motion.div>
            ))}

            {/* Antidote Card */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 120, damping: 12 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.04, rotate: [0, -1, 1, 0], transition: { duration: 0.3 } }}
              className="p-8 bg-gradient-to-br from-red-600 via-orange-600 to-pink-600 text-white border border-transparent rounded-2xl flex flex-col justify-between min-h-[250px] shadow-2xl cursor-pointer"
            >
              <div className="text-white/80 font-mono text-xs font-black">THE CORE TRUTH // 心智决胜真理</div>
              <div className="my-4">
                <p className="text-2xl font-black tracking-tight leading-none">
                  NOT VALUE FROM: <br />
                  <span className="font-serif italic font-light text-black">“I found it on Amazon.”</span>
                </p>
                <p className="text-xs font-sans text-white/90 mt-3 font-medium leading-relaxed">绝对不是：“我是在亚马逊通过筛选便宜价格偶然淘到它的。” 价格驱动没有忠诚度。</p>
              </div>
              <div className="text-[10px] font-mono tracking-widest text-white bg-black/30 px-3 py-1 rounded inline-block self-start font-bold uppercase">心智溯源判定完成 // INSIGHT FULL</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- High Luxury Infinite Scrolling Marquee Effect --- */}
      <div className="w-full overflow-hidden bg-gradient-to-r from-red-600 to-pink-600 py-6 whitespace-nowrap mix-blend-difference my-12 select-none shadow-xl">
        <motion.div 
          animate={{ x: [0, -1000] }}
          transition={{ repeat: Infinity, ease: "linear", duration: 18 }}
          className="inline-block text-white font-mono tracking-[0.3em] font-black text-xl sm:text-2xl uppercase"
        >
          CREATING DEMAND IS PREMIUM REALITY // OFFLINE CAPTURES HEARTS // COOCAA 2026 GLOBAL RISE // 旭日计划全域重构 //&nbsp;
          CREATING DEMAND IS PREMIUM REALITY // OFFLINE CAPTURES HEARTS // COOCAA 2026 GLOBAL RISE // 旭日计划全域重构 //&nbsp;
        </motion.div>
      </div>

      {/* ========================================================
          SECTION 4: THE SHIFT (INTERACTIVE PORTFOLIO ALLOCATION)
         ======================================================== */}
      <section className="relative min-h-screen w-full py-32 px-6 flex flex-col justify-center overflow-hidden">
        <canvas ref={section4Canvas} className="absolute inset-0 pointer-events-none mix-blend-screen opacity-30" />
        
        <div className="max-w-6xl w-full mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] tracking-[0.3em] font-mono text-pink-500 block uppercase">// 资源配置全局重构 // PORTFOLIO STRATEGY</span>
            <h3 className="text-5xl sm:text-6xl font-black tracking-tighter leading-none">
              THE SHIFT <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-pink-500">攻守道全盘易帜</span>
            </h3>
            <motion.p style={{ color: dynamicSubTextColor }} className="text-sm font-light leading-relaxed font-sans">
              告别防守型的残余存量竞价流失，转向进攻型、引爆全域潮流的文化与感官体验占领。重塑渠道预算矩阵。
            </motion.p>
            <div className="pt-4 border-t border-red-500/20">
              <p className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500">
                全面砍掉低效流量买量，将预算注入线下空间与顶级社群，激活品牌溢价。
              </p>
            </div>
          </div>

          <motion.div 
            style={{ borderColor: dynamicBorderColor, backgroundColor: dynamicCardBg }}
            className="lg:col-span-7 border p-8 rounded-3xl backdrop-blur-2xl shadow-2xl space-y-12"
          >
            
            {/* Current Model */}
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <motion.span style={{ color: dynamicSubTextColor }} className="text-xs font-mono tracking-wider">HISTORIC BUDGET // 传统悲剧预算模式</motion.span>
                <span className="text-xs font-mono text-red-500 font-bold">内卷消耗损耗状态</span>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span>Amazon Direct Bidding Platform (平台单一依赖)</span>
                    <span>80%</span>
                  </div>
                  <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: "80%" }} transition={{ duration: 1.2, ease: "easeOut" }} className="h-full bg-red-600" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1 opacity-60">
                    <span>Direct Brand Equity Experience (品牌自主建设)</span>
                    <span>20%</span>
                  </div>
                  <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: "20%" }} transition={{ duration: 1.2, ease: "easeOut" }} className="h-full bg-black/40" />
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center font-mono text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-pink-500 text-xs tracking-widest py-3 border-y border-red-500/20 font-bold animate-pulse">
              TRANSFORMING CHANNELS TO SUNRISE MATRIX // 全域矩阵焕新
            </div>

            {/* New Model */}
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-mono tracking-wider font-bold">PROPOSED HORIZON ALLOCATION // 旭日计划健康资源重组</span>
                <span className="text-xs font-mono text-emerald-400 tracking-widest font-black">HIGH VALUE ALPHA</span>
              </div>
              
              <div className="space-y-4">
                {[
                  { label: "Amazon Conversion Capture (亚马逊精准需求捕获收割)", pct: "55%", gradient: "from-red-500 to-orange-500" },
                  { label: "Premium Offline Experience Spaces (高端核心商圈空间体验)", pct: "25%", gradient: "from-orange-500 to-yellow-500", colorText: "text-orange-500" },
                  { label: "Lifestyle Creators & Trend Leaders (生活方式意见领袖矩阵)", pct: "15%", gradient: "from-pink-500 to-red-500", colorText: "text-pink-400" },
                  { label: "High-Impact Growth Breakthrough Experiments (前沿高爆破点创新实验)", pct: "5%", gradient: "from-gray-500 to-black", opacity: "opacity-70" }
                ].map((item, index) => (
                  <div key={index} className={item.opacity || ""}>
                    <div className="flex justify-between text-xs font-mono mb-1 font-bold">
                      <span>{item.label}</span>
                      <span className={`text-base font-black ${item.colorText || ""}`}>{item.pct}</span>
                    </div>
                    <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} whileInView={{ width: item.pct }} transition={{ duration: 1.5, delay: index * 0.1, ease: "easeOut" }} className={`h-full bg-gradient-to-r ${item.gradient}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        </div>
      </section>

      {/* ========================================================
          SECTION 5: BIG IDEA SHOWCASE (PARALLAX ZOOM ASSISTED)
         ======================================================== */}
      <section className="relative w-full">
        
        <div className="max-w-6xl mx-auto px-6 pt-32 pb-16">
          <span className="text-[10px] tracking-[0.3em] font-mono text-pink-500 block mb-3 uppercase">// 先锋媒介创意叙事 // CAMPAIGN VISUAL ENGINE</span>
          <h3 className="text-4xl sm:text-6xl font-black tracking-tight">
            Visual Disruption Assets <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-500 font-serif italic text-2xl sm:text-4xl">高端概念广告画面方案</span>
          </h3>
        </div>

        {/* Image 1 */}
        <motion.div style={{ borderColor: dynamicBorderColor }} className="w-full flex flex-col justify-start border-b mb-16 pb-8">
          <div className="w-full max-w-6xl mx-auto relative flex justify-center items-center py-4 px-6">
            <ScrollZoomImage src="/1.png" alt="Seeing is believing" />
          </div>
          <div className="max-w-6xl mx-auto w-full px-6 py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-t border-red-500/10">
            <div className="md:col-span-3 text-xs font-mono text-red-500 tracking-widest font-bold">[ CONCEPT MATRIX 01 ]</div>
            <div className="md:col-span-6 text-3xl sm:text-4xl font-black tracking-tighter">SEEING IS BELIEVING</div>
            <motion.div style={{ color: dynamicSubTextColor }} className="md:col-span-3 text-left md:text-right text-sm font-medium">如现实般真实，极致纯粹的视觉冲击。</motion.div>
          </div>
        </motion.div>

        {/* Image 2 */}
        <motion.div style={{ borderColor: dynamicBorderColor }} className="w-full flex flex-col justify-start border-b mb-16 pb-8">
          <div className="w-full max-w-6xl mx-auto relative flex justify-center items-center py-4 px-6">
            <ScrollZoomImage src="/2.png" alt="Incredibly big" />
          </div>
          <div className="max-w-6xl mx-auto w-full px-6 py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-t border-orange-500/10">
            <div className="md:col-span-3 text-xs font-mono text-orange-500 tracking-widest font-bold">[ CONCEPT MATRIX 02 ]</div>
            <div className="md:col-span-6 text-2xl sm:text-3xl font-bold tracking-tight">“Honey. I told you. It&apos;s incredibly big.”</div>
            <motion.div style={{ color: dynamicSubTextColor }} className="md:col-span-3 text-left md:text-right text-sm font-medium">“亲爱的。我说过了。真的超大。” 颠覆巨幕认知。</motion.div>
          </div>
        </motion.div>

        {/* Image 3 */}
        <motion.div style={{ borderColor: dynamicBorderColor }} className="w-full flex flex-col justify-start border-b mb-16 pb-8">
          <div className="w-full max-w-6xl mx-auto relative flex justify-center items-center py-4 px-6">
            <ScrollZoomImage src="/3.png" alt="Street light" />
          </div>
          <div className="max-w-6xl mx-auto w-full px-6 py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-t border-yellow-500/10">
            <div className="md:col-span-3 text-xs font-mono text-yellow-500 tracking-widest font-bold">[ CONCEPT MATRIX 03 ]</div>
            <div className="md:col-span-6 text-2xl sm:text-3xl font-black tracking-tight">Street light called in sick. We got you.</div>
            <motion.div style={{ color: dynamicSubTextColor }} className="md:col-span-3 text-left md:text-right text-sm font-medium">路灯请假了。我们来补位。极致的高光与背光控光能力。</motion.div>
          </div>
        </motion.div>

        {/* Image 4 */}
        <motion.div style={{ borderColor: dynamicBorderColor }} className="w-full flex flex-col justify-start border-b pb-8">
          <div className="w-full max-w-6xl mx-auto relative flex justify-center items-center py-4 px-6">
            <ScrollZoomImage src="/4.png" alt="Not the real sun" />
          </div>
          <div className="max-w-6xl mx-auto w-full px-6 py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-t border-pink-500/10">
            <div className="md:col-span-3 text-xs font-mono text-pink-500 tracking-widest font-bold">[ CONCEPT MATRIX 04 ]</div>
            <div className="md:col-span-6 text-2xl sm:text-3xl font-extralight tracking-tight">Don&apos;t worry. It&apos;s not the real sun. <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500">We&apos;re just too bright.</span></div>
            <motion.div style={{ color: dynamicSubTextColor }} className="md:col-span-3 text-left md:text-right text-sm font-medium">别担心。这不是真太阳。我们只是太亮。峰值亮度的绝对压制。</motion.div>
          </div>
        </motion.div>

      </section>

      {/* ========================================================
          SECTION 6: WHAT OFFLINE SHOULD LOOK LIKE
         ======================================================== */}
      <section className="relative min-h-screen w-full py-32 px-6 flex flex-col justify-center">
        <div className="max-w-6xl w-full mx-auto">
          
          <div className="mb-24">
            <span className="text-[10px] tracking-[0.3em] font-mono text-red-400 block mb-3 uppercase">// 空间场域布局战略 // SPATIAL ARCHITECTURE REALIZATION</span>
            <h3 className="text-4xl sm:text-6xl font-black tracking-tight">
              The Physical Frontier <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 font-serif italic text-2xl sm:text-4xl">打造比肩奢侈品的线下物理场域</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Card 1 */}
            <motion.div 
              style={{ borderColor: dynamicBorderColor, backgroundColor: dynamicCardBg }}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              whileHover={{ y: -12, scale: 1.01, borderColor: "rgba(239,68,68,0.4)" }}
              className="p-10 rounded-3xl border space-y-12 flex flex-col justify-between shadow-xl cursor-pointer"
            >
              <div>
                <motion.div 
                  animate={{ rotate: [0, 360] }} 
                  transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
                  className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-xs font-mono text-white mb-8 font-black"
                >
                  01
                </motion.div>
                <h4 className="text-2xl font-black tracking-tight mb-6">Premium placements // 顶级地段霸屏占领</h4>
                <motion.ul style={{ color: dynamicTextColor }} className="space-y-4 text-sm font-sans opacity-80">
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> Cyber Hub 核心商业体</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-orange-500" /> Ambience Mall 高端旗舰中心</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Metro Panels 交通核心长廊大屏</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-pink-500" /> Elite Tech Parks 顶级高新技术园区</li>
                </motion.ul>
              </div>
              <div className="pt-6 border-t border-red-500/10">
                <span className="text-[10px] font-mono uppercase text-red-400 tracking-widest block mb-1">STRATEGIC GOAL // 核心信条</span>
                <p className="text-md font-bold tracking-wide">Presence &gt; Reach (存在感重于无用触达)</p>
              </div>
            </motion.div>

            {/* Card 2 */}
            <motion.div 
              style={{ borderColor: dynamicBorderColor, backgroundColor: dynamicCardBg }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              whileHover={{ y: -12, scale: 1.01, borderColor: "rgba(249,115,22,0.4)" }}
              className="p-10 rounded-3xl border space-y-12 flex flex-col justify-between shadow-xl cursor-pointer"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center text-xs font-mono text-white mb-8 font-black">02</div>
                <h4 className="text-2xl font-black tracking-tight mb-6">Faces of Credibility // 阶层心智代言人</h4>
                <motion.ul style={{ color: dynamicTextColor }} className="space-y-4 text-sm font-sans opacity-80">
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-orange-500" /> Cultural Digital Creators 先锋极客</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Premium Lifestyle Icons 奢华生活家</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-pink-500" /> Elite Tech Ambassadors 产业意见领袖</li>
                </motion.ul>
              </div>
              <div className="pt-6 border-t border-orange-500/10">
                <span className="text-[10px] font-mono uppercase text-orange-400 tracking-widest block mb-1">CORE PERSUASION // 核心说服逻辑</span>
                <p className="text-md font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-500">“Why I made the absolute switch” (我为什么彻底抛弃竞品选择酷开)</p>
              </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div 
              style={{ borderColor: dynamicBorderColor, backgroundColor: dynamicCardBg }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              whileHover={{ y: -12, scale: 1.01, borderColor: "rgba(236,72,153,0.4)" }}
              className="p-10 rounded-3xl border space-y-12 flex flex-col justify-between shadow-xl cursor-pointer"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center text-xs font-mono text-white mb-8 font-black">03</div>
                <h4 className="text-2xl font-black tracking-tight mb-6">Physical Experiences // 感官极限实体交互</h4>
                <motion.ul style={{ color: dynamicTextColor }} className="space-y-4 text-sm font-sans opacity-80">
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-pink-500" /> 144Hz High-FPS Gaming Zone 游戏极速体验区</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-red-500" /> High-Spec Blind Panel Tests 盲测秒杀全场</li>
                  <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-orange-500" /> Immersive Interactive Hardware 巨幕互动长廊</li>
                </motion.ul>
              </div>
              <div className="pt-6 border-t border-pink-500/10">
                <span className="text-[10px] font-mono uppercase text-pink-400 tracking-widest block mb-1">STRATEGIC ATTRIBUTION // 终极交付</span>
                <p className="text-md font-bold tracking-wide text-pink-500">Sensory Proof-of-Value (颠覆视听的无可辩驳)</p>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 7: QUANTIFIABLE METRICS (KPI DASHBOARD)
         ======================================================== */}
      <section className="relative min-h-screen w-full bg-black py-32 px-6 flex flex-col justify-center border-t border-white/[0.02]">
        <div className="max-w-6xl w-full mx-auto">
          
          <div className="mb-20 grid grid-cols-1 lg:grid-cols-2 gap-8 items-end">
            <div>
              <span className="text-[10px] tracking-[0.3em] font-mono text-red-400 block mb-3 uppercase">// 估值考核体系重构 // QUANTIFIABLE METRICS</span>
              <h3 className="text-4xl sm:text-6xl font-black tracking-tight text-white">
                The Correct Metrics <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-pink-500 font-serif italic text-2xl sm:text-4xl">指标重塑 // 告别单一流量迷思</span>
              </h3>
            </div>
            <motion.div 
              whileHover={{ scale: 1.03, rotate: -0.5 }}
              className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl max-w-sm lg:justify-self-end cursor-help"
            >
              <span className="text-xs font-mono text-red-400 tracking-wider block font-bold">⚠️ REMOVED LOW-LEVEL ATTRIBUTION // 核心剔除指标</span>
              <p className="text-xs text-white/70 mt-1 font-sans">绝对不再唯亚马逊等单一电商渠道的、极度碎片的即时低质买量转化率是从。</p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Brand Search Vol", desc: "Organic search spikes across global query frameworks.", zh: "品牌全网主动搜索总量爆发式飞跃" },
              { title: "Direct Traffic Lift", desc: "Unattributed direct traffic growth to native brand points.", zh: "无须买量带来的直接访问与沉淀流量增幅" },
              { title: "Conversion Lift", desc: "Elevated transaction values in physical high-lux territories.", zh: "高价值地理区域全渠道底层转化率全面提振" },
              { title: "Long-Term Recall", desc: "Unprompted competitive consideration matrix score placement.", zh: "消费者无提示提及率与长期品牌忠诚心智留存" }
            ].map((kpi, idx) => (
              <motion.div 
                key={idx} 
                style={{ borderColor: dynamicBorderColor, backgroundColor: dynamicCardBg }}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                whileHover={{ scale: 1.03, borderColor: "rgba(239,68,68,0.3)" }}
                className="p-8 rounded-2xl border flex flex-col justify-between min-h-[240px] shadow-lg cursor-pointer"
              >
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-mono text-red-400 font-bold">KPI_STRATEGY_0{idx+1}</span>
                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
                  </div>
                  <h4 className="text-xl font-black tracking-tight text-white mb-2">{kpi.title}</h4>
                  <motion.p style={{ color: dynamicSubTextColor }} className="text-xs font-sans leading-relaxed mb-4">{kpi.desc}</motion.p>
                </div>
                <div className="pt-4 border-t border-red-500/10">
                  <p className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500 font-sans tracking-wide">{kpi.zh}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          FINAL SECTION: THE RADICAL CONCLUSION (PURE WHITE DEPTH)
         ======================================================== */}
      <section className="relative min-h-screen w-full flex flex-col justify-between p-8 sm:p-16 overflow-hidden">
        
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-pink-500/5 to-transparent rounded-full blur-[150px] pointer-events-none" />
        
        <motion.div style={{ borderColor: dynamicBorderColor }} className="w-full flex justify-between items-start pt-12 border-b pb-8">
          <span className="text-[10px] font-mono tracking-[0.3em] text-pink-500 font-bold uppercase">// 旭日计划战略结语 // STRATEGIC MANIFESTO SUMMARY</span>
          <span className="text-[10px] font-mono opacity-50">FINAL BRAND DIRECTIVE 2026 // VERSION 3.0_WHITE_EDITION</span>
        </motion.div>

        <div className="max-w-5xl my-auto py-16 space-y-24">
          <div className="space-y-6">
            <h4 className="text-4xl sm:text-7xl font-black tracking-tight leading-none uppercase">
              <RevealText text="Amazon captures intent." /> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 italic font-serif font-light text-3xl sm:text-6xl">
                Offline creates intent.
              </span>
            </h4>
            <motion.p style={{ color: dynamicSubTextColor }} className="text-base tracking-wide font-sans max-w-2xl leading-relaxed">
              亚马逊等站内渠道仅仅是在被动捡漏、收割那些早已形成完毕的购买意向。而线下极具统治力的物理高端场域，才是真正开天辟地、创造全新消费极度渴望的圣殿。
            </motion.p>
          </div>

          <div className="space-y-6">
            <h5 className="text-4xl sm:text-7xl font-black tracking-tighter leading-none uppercase">
              <RevealText text="People should think of Coocaa" /> <br />
              <span className="font-light text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-orange-400 to-red-500 font-serif">
                before opening Amazon.
              </span>
            </h5>
            <motion.p style={{ color: dynamicSubTextColor }} className="text-base tracking-wide font-sans max-w-2xl leading-relaxed">
              真正的胜利发生于消费者掏出手机、打开亚马逊进行乏味的价格比对之前——他们的大脑中，必须早就牢牢烙印着对 Coocaa（酷开）极致视听品质无可替代的渴望。
            </motion.p>
          </div>
        </div>

        <motion.div style={{ borderColor: dynamicBorderColor }} className="w-full pt-12 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h6 className="text-xs font-mono tracking-[0.4em] text-red-500 font-black">[ STRATEGY SYSTEM DEPLOYED // 全局战略部署完毕 ]</h6>
            <p className="text-3xl font-black tracking-widest mt-1">THE NEXT ERA // 开启新纪元</p>
            <motion.p style={{ color: dynamicSubTextColor }} className="text-xs tracking-wide mt-1">迈向全域攻心、降维打击的宏大品牌纪元 // 新时代 2026</motion.p>
          </div>
          <div className="text-left sm:text-right">
            <motion.p style={{ color: dynamicSubTextColor }} className="text-[10px] font-mono uppercase tracking-widest">Awwwards Presentation Layer Core Engine V3</motion.p>
            <p className="text-xs text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500 font-sans mt-1 font-bold">All proprietary rights fully secured.</p>
          </div>
        </motion.div>

      </section>
    </motion.div>
  );
}