"use client";

import { Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "Light", bg: "bg-white border border-zinc-200", fg: "#18181b" },
  { value: "dark", label: "Dark", bg: "bg-zinc-950", fg: "#fafafa" },
  { value: "midnight", label: "Midnight", bg: "bg-black", fg: "#e2e8f0" },
  { value: "forest", label: "Forest", bg: "bg-emerald-950", fg: "#d1fae5" },
  { value: "sunset", label: "Sunset", bg: "bg-orange-950", fg: "#fde68a" },
];

interface ThemeCardProps {
  theme: string | undefined;
  setTheme: (theme: string) => void;
}

export function ThemeCard({ theme, setTheme }: ThemeCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme</CardTitle>
        <CardDescription>Choose your visual style</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={cn(
                "relative flex flex-col items-center gap-2 p-2 rounded-xl transition-all",
                "hover:bg-accent",
                theme === t.value ? "ring-2 ring-primary" : ""
              )}
            >
              <div
                className={cn(
                  "h-10 w-full rounded-lg flex items-center justify-center",
                  t.bg
                )}
              >
                {theme === t.value && (
                  <Check className="h-4 w-4" style={{ color: t.fg }} />
                )}
              </div>
              <span className="text-xs text-muted-foreground">{t.label}</span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
