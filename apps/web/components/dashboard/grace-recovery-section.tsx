"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { HabitWithFrequency } from "@rock_ht/types";

interface GraceRecoverySectionProps {
  missedYesterdayHabits: HabitWithFrequency[];
  logYesterday: (habitId: string) => void;
  isLoggingYesterday: boolean;
}

/** Yesterday's missed habits, which can still be logged to keep streaks. */
export function GraceRecoverySection({
  missedYesterdayHabits,
  logYesterday,
  isLoggingYesterday,
}: GraceRecoverySectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8"
    >
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Yesterday
        </h2>
        <span className="text-[10px] text-amber-500 bg-amber-500/10 rounded-full px-2 py-0.5 font-medium">
          Grace recovery
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Missed these yesterday? Log them now to preserve your streaks.
      </p>
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {missedYesterdayHabits.map((habit) => (
            <motion.div
              key={habit.id}
              layout
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="group relative flex items-center gap-4 rounded-2xl border border-dashed border-border/60 p-4 bg-card/40"
            >
              <div
                className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full opacity-30"
                style={{ backgroundColor: habit.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-lg leading-none">{habit.icon}</span>
                  <span className="text-sm font-medium text-muted-foreground truncate">
                    {habit.title}
                  </span>
                </div>
              </div>
              <button
                onClick={() => logYesterday(habit.id)}
                disabled={isLoggingYesterday}
                className="shrink-0 text-xs font-medium text-amber-500 hover:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50"
              >
                Log yesterday
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
