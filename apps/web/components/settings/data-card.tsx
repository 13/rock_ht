"use client";

import { useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Check, Download, Upload, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAllHabits, getCompletions, createHabit, addCompletion } from "@rock_ht/db";
import { createClient } from "@/lib/supabase/client";
import type { TypedSupabaseClient } from "@rock_ht/db";
import { today } from "@rock_ht/utils";

function asDbClient(c: unknown): TypedSupabaseClient {
  return c as TypedSupabaseClient;
}

interface DataCardProps {
  user: User | null;
}

/** Export all habits + history as JSON, or import a previous backup. */
export function DataCard({ user }: DataCardProps) {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ habits: number; completions: number } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleExport() {
    if (!user) return;
    setExporting(true);
    try {
      const db = asDbClient(createClient());
      const [allHabits, allCompletions] = await Promise.all([
        getAllHabits(db, user.id),
        getCompletions(db, user.id),
      ]);

      const completionsByHabit = new Map<string, typeof allCompletions>();
      for (const c of allCompletions) {
        const list = completionsByHabit.get(c.habit_id) ?? [];
        list.push(c);
        completionsByHabit.set(c.habit_id, list);
      }

      const payload = {
        version: 1,
        exported_at: new Date().toISOString(),
        habits: allHabits.map((h) => ({
          title: h.title,
          description: h.description,
          icon: h.icon,
          color: h.color,
          frequency: h.frequency,
          target_value: h.target_value,
          target_unit: h.target_unit,
          reminder_time: h.reminder_time,
          reminder_enabled: h.reminder_enabled,
          is_archived: h.is_archived,
          created_at: h.created_at,
          completions: (completionsByHabit.get(h.id) ?? []).map((c) => ({
            completed_date: c.completed_date,
            value: c.value,
            note: c.note,
          })),
        })),
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rock_ht-export-${today()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setImportError(null);
    setImportResult(null);
    setImporting(true);

    try {
      const text = await file.text();
      const payload = JSON.parse(text);

      if (payload.version !== 1 || !Array.isArray(payload.habits)) {
        throw new Error("Invalid rock export file.");
      }

      const db = asDbClient(createClient());
      let totalCompletions = 0;

      for (const h of payload.habits) {
        if (!h.title || !h.frequency) continue;

        const newHabit = await createHabit(db, user.id, {
          title: h.title,
          description: h.description ?? undefined,
          icon: h.icon ?? "✨",
          color: h.color ?? "#6366f1",
          frequency: h.frequency,
          target_value: h.target_value ?? 1,
          target_unit: h.target_unit ?? undefined,
          reminder_time: h.reminder_time ?? undefined,
          reminder_enabled: h.reminder_enabled ?? false,
        });

        if (Array.isArray(h.completions)) {
          await Promise.all(
            h.completions.map((c: { completed_date: string; value?: number; note?: string }) =>
              addCompletion(db, user.id, {
                habit_id: newHabit.id,
                date: c.completed_date,
                value: c.value ?? 1,
                note: c.note ?? undefined,
              })
            )
          );
          totalCompletions += h.completions.length;
        }
      }

      setImportResult({ habits: payload.habits.length, completions: totalCompletions });
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Data</CardTitle>
        <CardDescription>Export all your habits and history, or import a previous backup</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={exporting}
            className="gap-2 flex-1"
          >
            <Download className="h-4 w-4" />
            {exporting ? "Exporting…" : "Export JSON"}
          </Button>

          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="gap-2 flex-1"
          >
            <Upload className="h-4 w-4" />
            {importing ? "Importing…" : "Import JSON"}
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImport}
          />
        </div>

        {importResult && (
          <div className="flex items-start gap-2.5 rounded-xl bg-green-500/10 border border-green-500/20 p-3">
            <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">
              Imported <span className="font-semibold">{importResult.habits}</span> habits
              and <span className="font-semibold">{importResult.completions}</span> completions.
            </p>
          </div>
        )}

        {importError && (
          <div className="flex items-start gap-2.5 rounded-xl bg-destructive/10 border border-destructive/20 p-3">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">{importError}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
