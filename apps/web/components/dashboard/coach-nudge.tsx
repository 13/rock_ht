"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function CoachNudge() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4"
    >
      <Link
        href="/coach"
        className="block rounded-2xl border border-primary/20 bg-primary/5 p-5 hover:bg-primary/10 transition-colors group"
      >
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 group-hover:bg-primary/25 transition-colors">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Ask your AI coach
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Get personalized advice on your habits and streaks
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
