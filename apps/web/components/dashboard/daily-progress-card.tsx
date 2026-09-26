"use client";

import { motion } from "framer-motion";
import { CircularProgress } from "@/components/ui/progress";
import { getMotivationalMessage } from "@rock_ht/utils";

interface DailyProgressCardProps {
  completed: number;
  total: number;
  percentage: number;
}

export function DailyProgressCard({ completed, total, percentage }: DailyProgressCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-6 mb-8 p-5 rounded-2xl bg-card border border-border"
    >
      <CircularProgress value={percentage} size={80} strokeWidth={7}>
        <span className="text-sm font-bold text-foreground">
          {percentage}%
        </span>
      </CircularProgress>
      <div>
        <p className="text-lg font-semibold text-foreground">
          {getMotivationalMessage(completed, total)}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5">
          {completed} of {total} habits done
        </p>
      </div>
    </motion.div>
  );
}
