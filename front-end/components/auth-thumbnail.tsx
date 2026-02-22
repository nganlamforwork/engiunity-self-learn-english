"use client";

import { motion } from "framer-motion";
import { Brain, Languages, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

interface Particle {
  top: string;
  left: string;
  duration: number;
  delay: number;
}

interface AuthThumbnailProps {
  title?: string;
  subtitle?: string;
  description?: string;
  tags?: string[];
  particleCount?: number;
}

export function AuthThumbnail({
  title = "Engiunity",
  subtitle = "Hệ thống học tập AI",
  description,
  tags = ["#SmartLearning", "#AIPowered", "#FreeForever"],
  particleCount = 15,
}: AuthThumbnailProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    setParticles(
      [...Array(particleCount)].map(() => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        duration: 4 + Math.random() * 6,
        delay: Math.random() * 10,
      }))
    );
  }, [particleCount]);

  return (
    <div className="relative hidden md:flex flex-col items-center justify-center w-full h-full bg-muted/20 overflow-hidden border-r border-border/40">
      {/* Deep Background Layering */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(var(--primary),0.06),transparent_70%)]" />
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-success/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: "3s" }} />
      {/* Decorative Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage:
            "linear-gradient(currentColor 1.5px, transparent 1.5px), linear-gradient(to right, currentColor 1.5px, transparent 1.5px)",
          backgroundSize: "70px 70px",
        }}
      />

      {/* Floating Particles */}
      {particles.map((p, i) => (
        <motion.div
          key={i}
          animate={{
            opacity: [0.1, 0.4, 0.1],
            scale: [1, 1.3, 1],
            y: [0, -40, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
          }}
          className="absolute w-3 h-3 bg-primary rounded-full blur-[5px]"
          style={{
            top: p.top,
            left: p.left,
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 flex flex-col items-center text-center p-20 max-w-[90%] 
          before:content-[''] before:absolute before:inset-0 before:-z-10 
          before:backdrop-blur-3xl before:bg-background/20 
          before:[mask-image:radial-gradient(circle_at_center,white_0%,transparent_90%)]"
      >

        {/* Large Hero Logo Area */}
        <div className="relative mb-12 group">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-[80px] group-hover:bg-primary/30 transition-all duration-1000 scale-150" />
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-48 w-48"
          >
            <Image
              src="/Engiunity.svg"
              alt="Engiunity Logo"
              fill
              className="object-contain drop-shadow-[0_0_40px_rgba(var(--primary),0.5)]"
            />
          </motion.div>

          {/* Orbiting Icons */}
          <motion.div
            animate={{ y: [0, -20, 0], rotate: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 -right-10 p-4 bg-background/80 backdrop-blur-2xl border border-border/40 rounded-[1.5rem] shadow-xl"
          >
            <Brain className="h-7 w-7 text-primary" />
          </motion.div>
          <motion.div
            animate={{ y: [0, 20, 0], x: [0, -10, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -bottom-6 -left-10 p-4 bg-background/80 backdrop-blur-2xl border border-border/40 rounded-[1.5rem] shadow-xl"
          >
            <Languages className="h-7 w-7 text-success" />
          </motion.div>
          <motion.div
            animate={{ y: [10, -10, 10], x: [5, -5, 5] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -top-8 -left-8 p-3 bg-background/80 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-lg text-primary"
          >
            <Zap className="h-5 w-5" />
          </motion.div>
        </div>

        <h2 className="text-6xl font-bold text-foreground mb-4 tracking-tight">{title}</h2>
        
        <div className="flex items-center gap-4 mb-6">
          <div className="h-[1.5px] w-8 bg-gradient-to-r from-transparent to-primary/50" />
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-base font-semibold text-muted-foreground whitespace-nowrap">
              {subtitle}
            </span>
          </div>
          <div className="h-[1.5px] w-8 bg-gradient-to-l from-transparent to-primary/50" />
        </div>

        {description && (
          <p className="text-muted-foreground text-base leading-relaxed max-w-[320px]">
            {description}
          </p>
        )}
      </motion.div>

      {/* Premium Bottom Badges */}
      <div className="absolute bottom-12 flex flex-wrap justify-center gap-4 px-8">
        {tags.map((tag, i) => (
          <div
            key={i}
            className="group flex items-center gap-2 px-6 py-3 rounded-full border border-border/40 bg-background/40 backdrop-blur-xl transition-all hover:bg-background/60 cursor-default"
          >
            <div className={`w-2 h-2 rounded-full animate-pulse ${i === 0 ? "bg-primary" : "bg-muted-foreground"}`} />
            <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors duration-300">
              {tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
