"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/layout/header";
import { WeekInsightCard } from "@/components/analytics/week-insight-card";
import { DailyProgressCard } from "@/components/dashboard/daily-progress-card";
import { TodayHabitsSection } from "@/components/dashboard/today-habits-section";
import { GraceRecoverySection } from "@/components/dashboard/grace-recovery-section";
import { CoachNudge } from "@/components/dashboard/coach-nudge";
import { ReflectionNudge } from "@/components/dashboard/reflection-nudge";
import { CreateHabitModal, EditHabitModal } from "@/components/dashboard/habit-modals";
import { useHabits } from "@/hooks/use-habits";
import { useCompletions } from "@/hooks/use-completions";
import { useStreaks } from "@/hooks/use-streaks";
import { useRealtimeSync } from "@/hooks/use-realtime";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useHabitReminders } from "@/hooks/use-web-notifications";
import { useJournal } from "@/hooks/use-journal";
import {
  filterTodayHabits,
  getDailyProgress,
  isScheduledOn,
  today,
  yesterday,
} from "@rock_ht/utils";
import type { HabitWithFrequency } from "@rock_ht/types";

export default function DashboardPage() {
  const {
    habits,
    isLoading,
    createHabit,
    updateHabit,
    archiveHabit,
    deleteHabit,
  } = useHabits();
  const {
    completedTodayIds,
    toggleCompletion,
    monthCompletions,
    completedYesterdayIds,
    todayCompletionMap,
    logYesterday,
    isLoggingYesterday,
    updateNote,
  } = useCompletions();
  const { getStreak } = useStreaks();
  const { todayEntry } = useJournal();

  useRealtimeSync();
  useHabitReminders(habits);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitWithFrequency | null>(
    null
  );

  const openCreate = useCallback(() => setShowCreateModal(true), []);

  useKeyboardShortcuts({
    n: openCreate,
    " ": () => {
      // Space toggles the first incomplete today habit
      const todayHabits = filterTodayHabits(habits);
      const first = todayHabits.find((h) => !completedTodayIds.has(h.id));
      if (first) toggleCompletion({ habit_id: first.id, date: todayStr });
    },
  });

  const todayHabits = filterTodayHabits(habits);
  const { completed, total, percentage } = getDailyProgress(
    habits,
    completedTodayIds
  );
  const todayStr = today();
  const yesterdayStr = yesterday();

  // Habits scheduled yesterday that weren't completed (grace recovery candidates)
  const missedYesterdayHabits = habits.filter(
    (h) =>
      !h.is_archived &&
      !completedYesterdayIds.has(h.id) &&
      isScheduledOn(h.frequency, yesterdayStr)
  );

  return (
    <>
      <Header title="Today" subtitle="Your daily habits" />

      <div className="p-6 max-w-2xl mx-auto">
        {/* Daily Progress Ring */}
        <DailyProgressCard completed={completed} total={total} percentage={percentage} />

        {/* Week insight */}
        {!isLoading && habits.length > 0 && (
          <WeekInsightCard habits={habits} completions={monthCompletions} />
        )}

        {/* Habits List */}
        <TodayHabitsSection
          isLoading={isLoading}
          todayHabits={todayHabits}
          todayStr={todayStr}
          completedTodayIds={completedTodayIds}
          todayCompletionMap={todayCompletionMap}
          getStreak={getStreak}
          onAdd={openCreate}
          toggleCompletion={toggleCompletion}
          onEdit={setEditingHabit}
          archiveHabit={archiveHabit}
          deleteHabit={deleteHabit}
          updateNote={updateNote}
        />

        {/* Yesterday — Grace Recovery */}
        {!isLoading && missedYesterdayHabits.length > 0 && (
          <GraceRecoverySection
            missedYesterdayHabits={missedYesterdayHabits}
            logYesterday={logYesterday}
            isLoggingYesterday={isLoggingYesterday}
          />
        )}

        {/* AI Coach nudge */}
        {!isLoading && <CoachNudge />}

        {/* Today's Reflection nudge */}
        {!isLoading && <ReflectionNudge todayEntry={todayEntry} />}
      </div>

      {/* Create Modal */}
      <CreateHabitModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        createHabit={createHabit}
      />

      {/* Edit Modal */}
      <EditHabitModal
        editingHabit={editingHabit}
        onClose={() => setEditingHabit(null)}
        updateHabit={updateHabit}
      />
    </>
  );
}
