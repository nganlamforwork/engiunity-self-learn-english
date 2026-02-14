"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ArrowRight, KeyboardIcon, Lock, MessageSquare, Mic } from "lucide-react";
import Link from "next/link";

export default function SpeakingPracticePage() {
  return (
    <div className="space-y-6 py-6">
      <PageHeader
        title="Speaking Practice"
        description="Improve your speaking skills through multiple practice modes"
        backHref="/learning"
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Simulation Mode - AVAILABLE */}
        <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow border-primary/20 dark:border-primary/30">
          <div className="flex items-start justify-between">
            <div className="p-3 rounded-xl bg-primary/10 dark:bg-primary/20">
              <KeyboardIcon className="w-6 h-6 text-primary" />
            </div>
            <Badge variant="success" className="text-xs">Available</Badge>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Simulation Mode</h3>
            <p className="text-sm text-muted-foreground">
              Practice IELTS Speaking by typing your responses. Perfect for idea generation and vocabulary building without pronunciation pressure.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">Typing</Badge>
            <Badge variant="secondary" className="text-xs">IELTS Format</Badge>
            <Badge variant="secondary" className="text-xs">AI Grading</Badge>
          </div>

          <Link href="/learning/speaking/simulation/sessions" className="block">
            <Button className="w-full gap-2">
              Start Practicing
              <ArrowRight size={16} />
            </Button>
          </Link>
        </Card>

        {/* Chat Practice - COMING SOON */}
        <Card className="p-6 space-y-4 opacity-60 hover:opacity-70 transition-opacity">
          <div className="flex items-start justify-between">
            <div className="p-3 rounded-xl bg-muted">
              <MessageSquare className="w-6 h-6 text-muted-foreground" />
            </div>
            <Badge variant="secondary" className="text-xs gap-1">
              <Lock size={12} />
              Coming Soon
            </Badge>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Chat Practice</h3>
            <p className="text-sm text-muted-foreground">
              Interactive text-based conversation with AI. Practice back-and-forth dialogue in a supportive environment.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">Typing</Badge>
            <Badge variant="secondary" className="text-xs">Interactive</Badge>
            <Badge variant="secondary" className="text-xs">Real-time</Badge>
          </div>

          <Button className="w-full" disabled>
            Coming Soon
          </Button>
        </Card>

        {/* Dialogue Mode - COMING SOON */}
        <Card className="p-6 space-y-4 opacity-60 hover:opacity-70 transition-opacity">
          <div className="flex items-start justify-between">
            <div className="p-3 rounded-xl bg-muted">
              <Mic className="w-6 h-6 text-muted-foreground" />
            </div>
            <Badge variant="secondary" className="text-xs gap-1">
              <Lock size={12} />
              Coming Soon
            </Badge>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Dialogue Mode</h3>
            <p className="text-sm text-muted-foreground">
              Voice-to-voice conversation practice. Develop natural speaking reflexes and improve pronunciation in real-time.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">Voice</Badge>
            <Badge variant="secondary" className="text-xs">Pronunciation</Badge>
            <Badge variant="secondary" className="text-xs">Real-time</Badge>
          </div>

          <Button className="w-full" disabled>
            Coming Soon
          </Button>
        </Card>
      </div>

      {/* Info Section */}
      <Card className="p-6 bg-muted/50 dark:bg-muted/20 border-none">
        <h4 className="font-semibold mb-3">Why Multiple Practice Modes?</h4>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">Simulation Mode (Typing)</strong> - Build confidence by focusing on ideas and vocabulary without speaking pressure
          </p>
          <p>
            <strong className="text-foreground">Chat Practice</strong> - Develop conversational skills through interactive dialogue
          </p>
          <p>
            <strong className="text-foreground">Dialogue Mode (Voice)</strong> - Master pronunciation and speaking fluency
          </p>
        </div>
      </Card>
    </div>
  );
}
