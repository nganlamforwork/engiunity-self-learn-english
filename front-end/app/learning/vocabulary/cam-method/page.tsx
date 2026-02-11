"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CAMAnalysis } from '@/components/pages/learning/vocabulary/cam-method/CAMAnalysis';
import { CAMCTA } from '@/components/pages/learning/vocabulary/cam-method/CAMCTA';
import { CAMUsageGuide } from '@/components/pages/learning/vocabulary/cam-method/CAMUsageGuide';
import { CAMPrinciples } from '@/components/pages/learning/vocabulary/cam-method/CAMPrinciples';
import { CAMPhases } from '@/components/pages/learning/vocabulary/cam-method/CAMPhases';
import { CAMHero } from '@/components/pages/learning/vocabulary/cam-method/CAMHero';

export default function CAMOverviewPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 overflow-x-clip focus:outline-none">
      {/* Global Background Decorative Elements (Style bám sát Overview) */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <motion.div 
          animate={{ 
            y: [0, 50, 0],
            x: [0, 30, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
          className="absolute top-[5%] -left-20 w-80 h-80 bg-primary/5 rounded-full blur-[100px]"
        />
        <motion.div 
          animate={{ 
            y: [0, -40, 0],
            x: [0, -50, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ repeat: Infinity, duration: 25, ease: "easeInOut" }}
          className="absolute top-[30%] -right-20 w-96 h-96 bg-palette-blue/5 rounded-full blur-[120px]"
        />
      </div>

      <div className="space-y-6">
        <CAMHero />
        <div className="w-full">
          <CAMAnalysis />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          <CAMPhases />
          <CAMUsageGuide />
        </div>
        <div className="space-y-12">
          <CAMPrinciples />
        </div>
      </div>
    </div>
  );
}
