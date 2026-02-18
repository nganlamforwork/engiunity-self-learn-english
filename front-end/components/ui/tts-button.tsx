"use client";

import { cn } from "@/lib/utils";
import { Square, Volume2 } from "lucide-react";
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

  const toggleSpeech = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent accordion from toggling
    
    if (!isSupported || !text) return;

    // If already speaking, stop and return
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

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
      // but the toggleSpeech function itself can be called.
      // However, usually we want to stop propagation here too if it's nested.
      e.stopPropagation();
      toggleSpeech(e as any);
    }
  };

  if (!isSupported) return null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={toggleSpeech}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex items-center justify-center rounded-full p-1.5 transition-all duration-300 cursor-pointer",
        "bg-primary/5 text-primary hover:bg-primary-subtle hover:scale-110 active:scale-95",
        isSpeaking && "bg-primary/15 text-primary ring-1 ring-primary/20",
        className
      )}
      title="Nghe phát âm"
    >
      {isSpeaking ? (
        <Square size={size} className="fill-current" />
      ) : (
        <Volume2 size={size} strokeWidth={2.5} />
      )}
    </div>
  );
};
