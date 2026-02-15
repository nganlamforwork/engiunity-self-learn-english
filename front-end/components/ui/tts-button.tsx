"use client";

import { cn } from "@/lib/utils";
import { Loader2, Volume2 } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

interface TTSButtonProps {
  text: string;
  className?: string;
  size?: number;
}

export const TTSButton: React.FC<TTSButtonProps> = ({ 
  text, 
  className,
  size = 14
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const loadVoices = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (!window.speechSynthesis) {
        setIsSupported(false);
        return;
      }

      loadVoices();
      // Voices are loaded asynchronously in some browsers
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, [loadVoices]);

  const getBestVoice = useCallback(() => {
    if (voices.length === 0) return null;

    // Filter English voices
    const enVoices = voices.filter(v => v.lang.startsWith("en"));
    
    // Priority list for high-quality voices
    const priorityKeywords = ["neural", "google", "natural", "premium"];
    
    // 1. Try to find a high-quality US English voice
    for (const keyword of priorityKeywords) {
      const bestUsVoice = enVoices.find(v => 
        v.lang === "en-US" && v.name.toLowerCase().includes(keyword)
      );
      if (bestUsVoice) return bestUsVoice;
    }

    // 2. Try to find any US English voice
    const usVoice = enVoices.find(v => v.lang === "en-US");
    if (usVoice) return usVoice;

    // 3. Fallback to any English voice
    return enVoices[0] || null;
  }, [voices]);

  const speak = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent accordion from toggling
    
    if (!isSupported || !text) return;

    // Stop any current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    const bestVoice = getBestVoice();
    if (bestVoice) {
      utterance.voice = bestVoice;
    } else {
      utterance.lang = "en-US";
    }

    utterance.rate = 0.8; // Slower pace for better clarity
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      // For keyboard events, we don't have a MouseEvent to stop propagation 
      // but the speak function itself can be called.
      // However, usually we want to stop propagation here too if it's nested.
      e.stopPropagation();
      speak(e as any);
    }
  };

  if (!isSupported) return null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={speak}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex items-center justify-center rounded-full p-1.5 transition-all duration-300 cursor-pointer",
        "bg-primary/5 text-primary hover:bg-primary/10 hover:scale-110 active:scale-95",
        isSpeaking && "opacity-70 cursor-not-allowed pointer-events-none",
        className
      )}
      title="Nghe phát âm"
    >
      {isSpeaking ? (
        <Loader2 size={size} className="animate-spin" />
      ) : (
        <Volume2 size={size} strokeWidth={2.5} />
      )}
    </div>
  );
};
