"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
  ArrowRight,
  BarChart,
  BookOpen,
  CheckCircle,
  Headphones,
  PenTool,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function Hero() {
  const { isAuthenticated } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [activeSkill, setActiveSkill] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);

  const skills = [
    {
      name: "Đọc",
      icon: <BookOpen className="h-5 w-5" />,
      color: "bg-info",
      score: 7.5,
    },
    {
      name: "Nghe",
      icon: <Headphones className="h-5 w-5" />,
      color: "bg-success",
      score: 8.0,
    },
    {
      name: "Viết",
      icon: <PenTool className="h-5 w-5" />,
      color: "bg-purple",
      score: 7.0,
    },
    {
      name: "Nói",
      icon: <BarChart className="h-5 w-5" />,
      color: "bg-orange",
      score: 7.5,
    },
  ];

  useEffect(() => {
    setMounted(true);
    setIsVisible(true);

    const handleMouseMove = (e: MouseEvent) => {
      if (!heroRef.current) return;

      const rect = heroRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      setMousePosition({ x, y });
    };

    const heroElement = heroRef.current;
    if (heroElement) {
      heroElement.addEventListener("mousemove", handleMouseMove);
    }

    // Auto-rotate through skills
    const interval = setInterval(() => {
      setActiveSkill((prev) => (prev + 1) % skills.length);
    }, 3000);

    return () => {
      if (heroElement) {
        heroElement.removeEventListener("mousemove", handleMouseMove);
      }
      clearInterval(interval);
    };
  }, [skills.length]);

  const calculateTransform = (factor: number) => {
    const moveX = (mousePosition.x - 0.5) * factor;
    const moveY = (mousePosition.y - 0.5) * factor;
    return `translate(${moveX}px, ${moveY}px)`;
  };

  return (
    <section
      ref={heroRef}
      className="w-full pt-32 pb-20 md:pt-40 md:pb-32 lg:pt-48 lg:pb-40 overflow-hidden relative"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-primary/5 to-background"></div>
        <div
          className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl"
          style={{ transform: calculateTransform(-15) }}
        ></div>
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          style={{ transform: calculateTransform(-10) }}
        ></div>
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-primary/30 rounded-full blur-3xl"></div>
      </div>

      <div className="container px-4 md:px-6 relative z-10 mx-auto">
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
          <div
            className={cn(
              "flex flex-col justify-center space-y-6 transition-all duration-700 transform",
              isVisible
                ? "translate-x-0 opacity-100"
                : "-translate-x-20 opacity-0",
            )}
          >
            <div className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary font-medium backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
              Tự học tiếng Anh với AI
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-bold sm:text-5xl xl:text-6xl/none">
                Học tiếng Anh theo cách của bạn với{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
                  Engiunity
                </span>
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                Nền tảng học tiếng Anh bằng AI: làm chủ từ vựng thông minh (khám
                phá → đắm chìm → sản sinh), viết có AI chấm bài và luyện nói.{" "}
                <span className="font-medium text-foreground">
                  Miễn phí — bạn chỉ cần cung cấp Google AI API key của mình.
                </span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={mounted && isAuthenticated ? "/learning/overview" : "/log-in"}
                className="w-full sm:w-auto"
              >
                <Button
                  size="lg"
                  className="w-full group"
                  endIcon={
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 text-primary-foreground" />
                  }
                >
                  {mounted && isAuthenticated ? "Vào trang học" : "Bắt đầu ngay"}
                </Button>
              </Link>
              <Link href="/about" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full"
                >
                  Tìm hiểu thêm
                </Button>
              </Link>
            </div>
          </div>

          <div
            className={cn(
              "transition-all duration-700 transform relative",
              isVisible
                ? "translate-x-0 opacity-100"
                : "translate-x-20 opacity-0",
            )}
          >
            {/* Interactive IELTS Score Visualization */}
            <div className="relative max-w-[500px] mx-auto">
              {/* Main circular progress visualization */}
              <div className="relative bg-card rounded-2xl shadow-xl border border-border p-8 overflow-hidden">
                <div className="absolute top-0 right-0 h-32 w-32 bg-primary-50 rounded-bl-full opacity-50"></div>
                {/* Circular progress chart */}
                <div className="relative w-64 h-64 mx-auto mb-6 mt-8">
                  {/* Background circles */}
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      className="[stroke:hsl(var(--border))]"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />

                    {/* Animated progress circles for each skill */}
                    {skills.map((skill, index) => {
                      const scoreFraction = skill.score / 9;
                      const circumference = 2 * Math.PI * 45;
                      const segmentLength = circumference / 4;
                      // Subtract a small amount (e.g., 4 units) for gap between segments
                      const gap = 4;
                      const maxViewableLength = segmentLength - gap;
                      const progressLength = scoreFraction * maxViewableLength;
                      
                      // rotation: -90 starts at top (12 o'clock)
                      const rotation = -90 + index * 90 + (gap / 2 / circumference) * 360;

                      const getStrokeColor = (variant: string) => {
                        const colors = {
                          info: "hsl(var(--info))",
                          success: "hsl(var(--success))",
                          purple: "hsl(var(--purple))",
                          orange: "hsl(var(--orange))",
                        };
                        return colors[variant as keyof typeof colors] || "hsl(var(--primary))";
                      };

                      return (
                        <circle
                          key={skill.name}
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke={getStrokeColor(skill.color.replace("bg-", ""))}
                          strokeWidth="8"
                          strokeDasharray={`${progressLength} ${circumference}`}
                          strokeDashoffset={0}
                          strokeLinecap="round"
                          style={{
                            transition: "stroke-dasharray 1.5s ease-in-out",
                            transformOrigin: "center",
                            transform: `rotate(${rotation}deg)`,
                            opacity: activeSkill === index ? 1 : 0.4,
                          }}
                        />
                      );
                    })}

                    {/* Center content */}
                    <foreignObject x="25" y="25" width="50" height="50">
                      <div className="h-full w-full flex flex-col items-center justify-center bg-card rounded-full shadow-inner border border-border">
                        <span className="text-2xl font-bold text-primary">
                          7.5
                        </span>
                      </div>
                    </foreignObject>
                  </svg>

                  {/* Skill indicators positioned around the circle */}
                  {skills.map((skill, index) => {
                    const angle = (index * Math.PI) / 2; // 90 degrees apart
                    const x = 50 + 60 * Math.cos(angle);
                    const y = 50 + 60 * Math.sin(angle);

                    return (
                      <div
                        key={skill.name}
                        className={`absolute flex items-center justify-center rounded-full p-1 transition-all duration-300 ${
                          activeSkill === index ? "scale-125" : "scale-100"
                        }`}
                        style={{
                          left: `${x}%`,
                          top: `${y}%`,
                          transform: "translate(-50%, -50%)",
                        }}
                      >
                        <div
                          className={`${
                            skill.color
                          } text-white rounded-full w-10 h-10 flex items-center justify-center ${
                            activeSkill === index
                              ? "ring-4 ring-primary/20"
                              : ""
                          }`}
                        >
                          {skill.icon}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Active skill details */}
                <div className="bg-muted rounded-xl p-4 transition-all duration-500">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`${skills[activeSkill].color} p-2 rounded-md text-white`}
                    >
                      {skills[activeSkill].icon}
                    </div>
                    <div>
                      <h4 className="font-medium">
                        {skills[activeSkill].name}
                      </h4>
                      <div className="text-sm text-muted-foreground">
                        Điểm hiện tại: {skills[activeSkill].score}/9.0
                      </div>
                    </div>
                  </div>

                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`absolute top-0 left-0 h-full ${skills[activeSkill].color}`}
                      style={{
                        width: `${(skills[activeSkill].score / 9) * 100}%`,
                        transition: "width 1s ease-out",
                      }}
                    ></div>
                  </div>

                  <div className="mt-3 text-xs flex justify-between">
                    <span>Xuất phát: 5.5</span>
                    <span className="font-medium text-primary">
                      +{(skills[activeSkill].score - 5.5).toFixed(1)} cải thiện
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating UI elements */}
              <div
                className="absolute top-4 -left-6 md:-left-12 bg-card rounded-lg shadow-lg border border-border p-2.5 animate-float z-20 hidden sm:block"
                style={{
                  animationDelay: "0.0s",
                  transform: calculateTransform(-25),
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary text-xs font-bold">
                      A+
                    </span>
                  </div>
                  <div className="text-sm leading-tight">
                    <p className="font-medium text-foreground">Điểm Viết</p>
                    <p className="text-primary font-bold">7.5/9.0</p>
                  </div>
                </div>
              </div>

              <div
                className="absolute bottom-48 -right-2 md:-right-12 bg-card rounded-lg shadow-lg border border-border p-2.5 animate-float z-20 hidden sm:block"
                style={{
                  animationDelay: "1.5s",
                  transform: calculateTransform(-15),
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary text-xs font-bold">
                      🎯
                    </span>
                  </div>
                  <div className="text-sm leading-tight">
                    <p className="font-medium text-foreground">Độ chính xác Nói</p>
                    <p className="text-primary font-bold">92%</p>
                  </div>
                </div>
              </div>

              {/* Goal badge repositioned */}
              <div
                className="absolute top-16 -right-6 md:-right-12 bg-card rounded-lg shadow-lg border border-border p-2.5 animate-float z-20"
                style={{
                  animationDelay: "2.5s",
                  transform: calculateTransform(-20),
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-success/10 flex items-center justify-center">
                    <CheckCircle className="h-3.5 w-3.5 text-success" />
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-foreground">Đạt mục tiêu</p>
                    <p className="text-success font-bold">Trong 8 tuần</p>
                  </div>
                </div>
              </div>

              {/* Decorative elements repositioned and hidden on small screens */}
              <div
                className="absolute -top-10 right-10 w-12 h-12 rounded-full border border-primary/10 animate-bounce-subtle hidden lg:block"
                style={{
                  animationDelay: "0.5s",
                  transform: calculateTransform(-5),
                }}
              ></div>
              <div
                className="absolute top-1/2 -left-20 w-8 h-8 rounded-full bg-primary/5 animate-bounce-subtle hidden lg:block"
                style={{
                  animationDelay: "1.2s",
                  transform: calculateTransform(-8),
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
