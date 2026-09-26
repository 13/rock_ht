"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { TodayReflectionCard } from "@/components/journal/today-reflection-card";
import { PastEntriesSection } from "@/components/journal/past-entries-section";
import {
  CreateJournalEntryModal,
  DeleteJournalEntryConfirm,
  EditJournalEntryModal,
} from "@/components/journal/journal-entry-modals";
import { useJournal } from "@/hooks/use-journal";
import type { JournalEntry } from "@rock_ht/types";

export default function JournalPage() {
  const {
    entries,
    todayEntry,
    todayEntryLoading,
    isLoading,
    createEntry,
    updateEntry,
    deleteEntry,
    upsertTodayAsync,
    isCreating,
    isUpdating,
    isSavingToday,
  } = useJournal();

  const [showCreate, setShowCreate] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Historical entries (exclude today's daily entry if it's in the list)
  const historicalEntries = entries.filter(
    (e) => !(!e.habit_id && e.id === todayEntry?.id)
  );

  return (
    <>
      <Header
        title="Journal"
        subtitle={`${entries.length} entr${entries.length !== 1 ? "ies" : "y"}`}
      />

      <div className="p-6 max-w-2xl mx-auto space-y-8">
        {/* ── Today's Reflection ─────────────────────────────────── */}
        <TodayReflectionCard
          todayEntry={todayEntry}
          todayEntryLoading={todayEntryLoading}
          upsertTodayAsync={upsertTodayAsync}
          isSavingToday={isSavingToday}
        />

        {/* ── Historical Entries ──────────────────────────────────── */}
        <PastEntriesSection
          historicalEntries={historicalEntries}
          isLoading={isLoading}
          onNew={() => setShowCreate(true)}
          onEdit={setEditingEntry}
          onDelete={setDeletingId}
        />
      </div>

      {/* Create Modal */}
      <CreateJournalEntryModal
        open={showCreate}
        onOpenChange={setShowCreate}
        createEntry={createEntry}
        isCreating={isCreating}
      />

      {/* Edit Modal */}
      <EditJournalEntryModal
        editingEntry={editingEntry}
        onClose={() => setEditingEntry(null)}
        updateEntry={updateEntry}
        isUpdating={isUpdating}
      />

      {/* Delete Confirm */}
      <DeleteJournalEntryConfirm
        deletingId={deletingId}
        onClose={() => setDeletingId(null)}
        deleteEntry={deleteEntry}
      />
    </>
  );
}
