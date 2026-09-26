"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { HabitCard } from "@/components/habits/habit-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  CompletionRow,
  HabitWithFrequency,
  StreakRow,
  ToggleCompletionInput,
} from "@rock_ht/types";

interface TodayHabitsSectionProps {
  isLoading: boolean;
  todayHabits: HabitWithFrequency[];
  todayStr: string;
  completedTodayIds: Set<string>;
  todayCompletionMap: Map<string, CompletionRow>;
  getStreak: (habitId: string) => StreakRow | null;
  onAdd: () => void;
  toggleCompletion: (input: ToggleCompletionInput) => void;
  onEdit: (habit: HabitWithFrequency) => void;
  archiveHabit: (habitId: string) => void;
  deleteHabit: (habitId: string) => void;
  updateNote: (input: { habitId: string; date: string; note: string }) => void;
}

/** "Habits" header + today's habit cards (or loading / empty state). */
export function TodayHabitsSection({
  isLoading,
  todayHabits,
  todayStr,
  completedTodayIds,
  todayCompletionMap,
  getStreak,
  onAdd,
  toggleCompletion,
  onEdit,
  archiveHabit,
  deleteHabit,
  updateNote,
}: TodayHabitsSectionProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Habits
        </h2>
        <Button size="sm" onClick={onAdd} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          Add habit
          <kbd className="ml-1 text-[10px] opacity-60 bg-background/50 px-1 rounded">
            N
          </kbd>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[72px] w-full" />
          ))}
        </div>
      ) : todayHabits.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <p className="text-4xl mb-3">✨</p>
          <p className="text-foreground font-medium">No habits for today</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Add your first habit to get started
          </p>
          <Button onClick={onAdd}>
            <Plus className="h-4 w-4" />
            Add your first habit
          </Button>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          {todayHabits.map((habit) => {
            const completion = todayCompletionMap.get(habit.id);
            return (
              <HabitCard
                key={habit.id}
                habit={habit}
                streak={getStreak(habit.id)}
                completed={completedTodayIds.has(habit.id)}
                completionNote={completion?.note}
                completionDate={todayStr}
                onToggle={() =>
                  toggleCompletion({
                    habit_id: habit.id,
                    date: todayStr,
                  })
                }
                onEdit={() => onEdit(habit)}
                onArchive={() => archiveHabit(habit.id)}
                onDelete={() => deleteHabit(habit.id)}
                onNoteChange={(habitId, date, note) =>
                  updateNote({ habitId, date, note })
                }
              />
            );
          })}
        </AnimatePresence>
      )}
    </div>
  );
}
