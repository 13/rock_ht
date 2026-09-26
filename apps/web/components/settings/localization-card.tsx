"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TimeFormat, DateFormat, ProfileRow, UpdateProfileInput } from "@rock_ht/types";

const TIME_FORMATS: { value: TimeFormat; label: string; example: string }[] = [
  { value: "12h", label: "12-hour", example: "9:30 AM" },
  { value: "24h", label: "24-hour", example: "09:30" },
];

const DATE_FORMATS: { value: DateFormat; label: string; example: string }[] = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY", example: "05/17/2026" },
  { value: "DD.MM.YYYY", label: "DD.MM.YYYY", example: "17.05.2026" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD", example: "2026-05-17" },
  { value: "D MMM YYYY", label: "D MMM YYYY", example: "17 May 2026" },
];

interface LocalizationCardProps {
  profile: ProfileRow | null;
  isUpdating: boolean;
  updateProfile: (input: UpdateProfileInput) => unknown;
}

export function LocalizationCard({ profile, isUpdating, updateProfile }: LocalizationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Localization</CardTitle>
        <CardDescription>Time and date display preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Time format */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Time format</p>
          <div className="flex gap-2">
            {TIME_FORMATS.map((tf) => {
              const active = (profile?.time_format ?? "12h") === tf.value;
              return (
                <button
                  key={tf.value}
                  disabled={isUpdating}
                  onClick={() => updateProfile({ time_format: tf.value })}
                  className={cn(
                    "flex-1 flex flex-col items-center gap-0.5 py-2.5 px-3 rounded-xl border transition-all",
                    "text-sm disabled:opacity-50",
                    active
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border bg-secondary/40 text-muted-foreground hover:bg-accent"
                  )}
                >
                  <span className="font-semibold">{tf.label}</span>
                  <span className="text-xs opacity-70">{tf.example}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date format */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Date format</p>
          <div className="grid grid-cols-2 gap-2">
            {DATE_FORMATS.map((df) => {
              const active = (profile?.date_format ?? "MM/DD/YYYY") === df.value;
              return (
                <button
                  key={df.value}
                  disabled={isUpdating}
                  onClick={() => updateProfile({ date_format: df.value })}
                  className={cn(
                    "flex flex-col items-start gap-0.5 py-2.5 px-3 rounded-xl border transition-all",
                    "text-sm disabled:opacity-50",
                    active
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border bg-secondary/40 text-muted-foreground hover:bg-accent"
                  )}
                >
                  <span className="font-semibold">{df.label}</span>
                  <span className="text-xs opacity-70">{df.example}</span>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
