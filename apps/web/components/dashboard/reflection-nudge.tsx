"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { JournalEntry } from "@rock_ht/types";

interface ReflectionNudgeProps {
  todayEntry: JournalEntry | null;
}

export function ReflectionNudge({ todayEntry }: ReflectionNudgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8"
    >
      <Link
        href="/journal"
        className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition-colors group"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              Today’s reflection
            </p>
            {todayEntry ? (
              <p className="text-sm text-foreground line-clamp-2 leading-relaxed">
                {todayEntry.content}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground/60 italic">
                How was your day? Tap to write a reflection…
              </p>
            )}
          </div>
          <span className="text-2xl ml-4 shrink-0 group-hover:scale-110 transition-transform">
            📔
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
