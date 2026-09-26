"use client";

import type { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface AccountCardProps {
  user: User | null;
  onSignOut: () => void;
}

export function AccountCard({ user, onSignOut }: AccountCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>Your account details</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
          <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <span className="text-sm font-semibold text-primary">
              {user?.email?.[0]?.toUpperCase() ?? "U"}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{user?.email}</p>
            <p className="text-xs text-muted-foreground">
              Member since {new Date(user?.created_at ?? "").toLocaleDateString()}
            </p>
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={onSignOut}>
          Sign out
        </Button>
      </CardContent>
    </Card>
  );
}
