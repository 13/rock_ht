"use client";

import { JournalEditor } from "@/components/journal/journal-editor";
import { Modal } from "@/components/ui/modal";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import type { CreateJournalEntryInput, JournalEntry, UpdateJournalEntryInput } from "@rock_ht/types";

interface CreateJournalEntryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  createEntry: (input: CreateJournalEntryInput) => Promise<unknown>;
  isCreating: boolean;
}

export function CreateJournalEntryModal({
  open,
  onOpenChange,
  createEntry,
  isCreating,
}: CreateJournalEntryModalProps) {
  async function handleCreate(input: CreateJournalEntryInput) {
    await createEntry(input);
    onOpenChange(false);
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="New journal entry"
      description="How was your day?"
    >
      <JournalEditor
        onSubmit={handleCreate}
        onCancel={() => onOpenChange(false)}
        isLoading={isCreating}
      />
    </Modal>
  );
}

interface EditJournalEntryModalProps {
  editingEntry: JournalEntry | null;
  onClose: () => void;
  updateEntry: (input: UpdateJournalEntryInput) => Promise<unknown>;
  isUpdating: boolean;
}

export function EditJournalEntryModal({
  editingEntry,
  onClose,
  updateEntry,
  isUpdating,
}: EditJournalEntryModalProps) {
  async function handleUpdate(input: CreateJournalEntryInput) {
    if (!editingEntry) return;
    await updateEntry({ id: editingEntry.id, content: input.content, mood: input.mood });
    onClose();
  }

  return (
    <Modal
      open={!!editingEntry}
      onOpenChange={(open) => !open && onClose()}
      title="Edit entry"
    >
      {editingEntry && (
        <JournalEditor
          initial={editingEntry}
          onSubmit={handleUpdate}
          onCancel={() => onClose()}
          isLoading={isUpdating}
        />
      )}
    </Modal>
  );
}

interface DeleteJournalEntryConfirmProps {
  deletingId: string | null;
  onClose: () => void;
  deleteEntry: (entryId: string) => void;
}

export function DeleteJournalEntryConfirm({
  deletingId,
  onClose,
  deleteEntry,
}: DeleteJournalEntryConfirmProps) {
  return (
    <ConfirmModal
      open={!!deletingId}
      onOpenChange={(open) => !open && onClose()}
      title="Delete entry"
      description="This journal entry will be permanently deleted."
      confirmLabel="Delete"
      variant="destructive"
      onConfirm={() => {
        if (deletingId) deleteEntry(deletingId);
        onClose();
      }}
    />
  );
}
