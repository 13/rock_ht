"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import { JournalEntryCard } from "@/components/journal/journal-entry-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { JournalEntry } from "@rock_ht/types";

interface PastEntriesSectionProps {
  historicalEntries: JournalEntry[];
  isLoading: boolean;
  onNew: () => void;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (entryId: string) => void;
}

/** Past journal entries grouped by month, with a "New entry" action. */
export function PastEntriesSection({
  historicalEntries,
  isLoading,
  onNew,
  onEdit,
  onDelete,
}: PastEntriesSectionProps) {
  const grouped = historicalEntries.reduce<Record<string, JournalEntry[]>>((acc, entry) => {
    const month = format(parseISO(entry.entry_date), "MMMM yyyy");
    if (!acc[month]) acc[month] = [];
    acc[month]!.push(entry);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Past entries
        </h3>
        <Button size="sm" onClick={onNew} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          New entry
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 text-muted-foreground"
        >
          <p className="text-3xl mb-3">📔</p>
          <p className="text-sm">No past entries yet</p>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([month, monthEntries]) => (
            <div key={month}>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {month}
              </h4>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {monthEntries.map((entry) => (
                    <JournalEntryCard
                      key={entry.id}
                      entry={entry}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
