import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ListChecks, Sparkle } from 'lucide-react';
import Link from 'next/link';

export const CAMCTA = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <Card className="bg-brand-accent text-brand-accent-foreground border-none overflow-hidden relative shadow-2xl shadow-primary/20">
        {/* Decorative elements */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ repeat: Infinity, duration: 20 }}
          className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"
        />
        <motion.div 
          animate={{ x: [0, 20, 0], y: [0, 20, 0] }}
          transition={{ repeat: Infinity, duration: 15 }}
          className="absolute bottom-5 left-10 w-12 h-12 bg-palette-yellow/20 rounded-full blur-xl"
        />

        <CardContent className="p-8 space-y-6 relative z-10">
          <div className="flex justify-between items-start">
            <div className="p-4 rounded-2xl bg-white/20 backdrop-blur-md shadow-inner">
              <ListChecks size={32} />
            </div>
            <Sparkle size={24} className="text-palette-yellow animate-pulse" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black font-raleway tracking-tight">Sẵn sàng trải nghiệm?</h3>
            <p className="text-brand-accent-foreground/80 text-sm font-medium leading-relaxed">
              Bắt đầu phiên học CAM của bạn ngay bây giờ để cảm nhận sự khác biệt 
              trong việc ghi nhớ và sử dụng từ vựng một cách tự nhiên nhất.
            </p>
          </div>

          <Link href="/learning/vocabulary/cam-method/sessions" className="block pt-2">
            <Button variant="secondary" className="w-full h-12 font-black text-base shadow-lg shadow-black/10 transition-all hover:scale-[1.02] active:scale-[0.98] group">
              Quản lý Sessions
              <ArrowRight size={20} className="ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
};
