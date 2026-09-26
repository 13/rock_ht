"use client";

import { HabitForm } from "@/components/habits/habit-form";
import { Modal } from "@/components/ui/modal";
import type { CreateHabitInput, HabitWithFrequency, UpdateHabitInput } from "@rock_ht/types";

interface CreateHabitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  createHabit: (input: CreateHabitInput) => Promise<unknown>;
}

export function CreateHabitModal({ open, onOpenChange, createHabit }: CreateHabitModalProps) {
  async function handleCreate(input: CreateHabitInput) {
    await createHabit(input);
    onOpenChange(false);
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="New habit"
      description="Build something worth keeping."
    >
      <HabitForm
        onSubmit={handleCreate}
        onCancel={() => onOpenChange(false)}
      />
    </Modal>
  );
}

interface EditHabitModalProps {
  editingHabit: HabitWithFrequency | null;
  onClose: () => void;
  updateHabit: (input: UpdateHabitInput) => Promise<unknown>;
}

export function EditHabitModal({ editingHabit, onClose, updateHabit }: EditHabitModalProps) {
  async function handleUpdate(input: CreateHabitInput) {
    if (!editingHabit) return;
    await updateHabit({ id: editingHabit.id, ...input });
    onClose();
  }

  return (
    <Modal
      open={!!editingHabit}
      onOpenChange={(open) => !open && onClose()}
      title="Edit habit"
    >
      {editingHabit && (
        <HabitForm
          initial={editingHabit}
          onSubmit={handleUpdate}
          onCancel={() => onClose()}
        />
      )}
    </Modal>
  );
}
