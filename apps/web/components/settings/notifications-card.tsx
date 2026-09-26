"use client";

import { useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface NotificationsCardProps {
  permission: NotificationPermission;
  requestPermission: () => Promise<boolean>;
}

export function NotificationsCard({ permission, requestPermission }: NotificationsCardProps) {
  const [requestingNotif, setRequestingNotif] = useState(false);

  async function handleRequestNotifications() {
    setRequestingNotif(true);
    await requestPermission();
    setRequestingNotif(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Receive browser alerts when a habit reminder is due
        </CardDescription>
      </CardHeader>
      <CardContent>
        {permission === "granted" ? (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
            <Bell className="h-4 w-4 text-green-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Notifications enabled
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                You’ll receive reminders for habits with a set reminder time.
              </p>
            </div>
          </div>
        ) : permission === "denied" ? (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
            <BellOff className="h-4 w-4 text-destructive shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Notifications blocked
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Allow notifications in your browser settings to enable reminders.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Enable browser notifications to get reminded when it’s time for a habit.
            </p>
            <Button
              onClick={handleRequestNotifications}
              disabled={requestingNotif}
              className="gap-2"
            >
              <Bell className="h-4 w-4" />
              {requestingNotif ? "Requesting…" : "Enable notifications"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
