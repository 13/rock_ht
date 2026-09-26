"use client";

import { CreditCard, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Plan } from "@rock_ht/utils";

interface PlanBillingCardProps {
  plan: Plan;
  isPro: boolean;
  currentPeriodEnd: string | null;
}

export function PlanBillingCard({ plan, isPro, currentPeriodEnd }: PlanBillingCardProps) {
  async function handleUpgrade() {
    const res = await fetch('/api/billing/checkout', { method: 'POST' })
    const { url } = await res.json()
    window.location.href = url
  }

  async function handleManageBilling() {
    const res = await fetch('/api/billing/portal', { method: 'POST' })
    const { url } = await res.json()
    window.location.href = url
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-base">Plan & Billing</CardTitle>
        </div>
        <CardDescription>Manage your subscription</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium capitalize">{plan}</span>
            {isPro && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                <Sparkles className="h-3 w-3" /> Pro
              </span>
            )}
          </div>
          {isPro && currentPeriodEnd && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Renews {new Date(currentPeriodEnd).toLocaleDateString()}
            </p>
          )}
          {!isPro && (
            <p className="text-xs text-muted-foreground mt-0.5">
              5 habits · No AI features
            </p>
          )}
        </div>
        {isPro ? (
          <Button variant="outline" size="sm" onClick={handleManageBilling}>
            Manage billing
          </Button>
        ) : (
          <Button size="sm" onClick={handleUpgrade}>
            Upgrade to Pro
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
