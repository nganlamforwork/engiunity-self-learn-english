"use client";

import { useRef } from "react";
import Link from "next/link";
import { useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle, KeyRound, ArrowRight } from "lucide-react";

export function Pricing() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const features = [
    "Ứng dụng hoàn toàn miễn phí",
    "Làm chủ từ vựng (CAM), chấm bài viết, luyện nói — đầy đủ tính năng",
    "Bạn cung cấp Google AI API key của mình → tự kiểm soát chi phí AI",
    "API key được mã hóa, lưu trữ an toàn; không thu phí dịch vụ",
  ];

  return (
    <section
      id="pricing"
      className="w-full py-20 md:py-28 lg:py-32 bg-background overflow-hidden relative flex justify-center"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-0 w-96 h-96 bg-primary-50/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-primary-100/20 rounded-full blur-3xl"></div>
      </div>

      <div className="container px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center justify-center space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50/50 px-3 py-1 text-sm text-primary-700 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-primary-500 mr-2"></span>
            Miễn phí — Mang theo API key của bạn
          </div>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
            Ứng dụng miễn phí, bạn chỉ cần API key
          </h2>
          <p className="text-muted-foreground md:text-xl/relaxed">
            Engiunity không thu phí. Để dùng các tính năng AI (từ vựng, chấm bài
            viết, luyện nói), bạn cung cấp Google AI API key của mình — bạn tự
            kiểm soát chi phí.
          </p>
        </div>

        <div
          ref={ref}
          className="mx-auto max-w-2xl py-12"
          style={{
            transform: isInView ? "translateY(0)" : "translateY(50px)",
            opacity: isInView ? 1 : 0,
            transition: "all 0.5s ease-out",
          }}
        >
          <div className="rounded-xl border border-border bg-card p-8 shadow-sm transition-all duration-500 hover:shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100">
                <KeyRound className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">Miễn phí</h3>
                <p className="text-muted-foreground text-sm">
                  Cung cấp Google AI API key của bạn để sử dụng AI
                </p>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 mt-0.5">
                    <CheckCircle className="h-3.5 w-3.5 text-primary-600" />
                  </div>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <p className="text-sm text-muted-foreground mb-6">
              Chưa có API key? Lấy miễn phí tại{" "}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:underline font-medium"
              >
                Google AI Studio
              </a>
              .
            </p>

            <Button
              size="lg"
              className="w-full group relative overflow-hidden"
              asChild
            >
              <Link href="/sign-up">
                <span className="absolute inset-0 w-full h-full bg-gradient-shine bg-[length:200%_100%] animate-background-shine opacity-0 group-hover:opacity-100 transition-opacity"></span>
                <span className="relative z-10 flex items-center justify-center gap-1">
                  Bắt đầu miễn phí
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
