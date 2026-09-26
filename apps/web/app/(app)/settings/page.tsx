"use client";

import { useTheme } from "next-themes";
import { useSubscription } from "@/hooks/use-subscription";
import { Header } from "@/components/layout/header";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { useWebNotifications } from "@/hooks/use-web-notifications";
import { AccountCard } from "@/components/settings/account-card";
import { PlanBillingCard } from "@/components/settings/plan-billing-card";
import { DataCard } from "@/components/settings/data-card";
import { NotificationsCard } from "@/components/settings/notifications-card";
import { LocalizationCard } from "@/components/settings/localization-card";
import { ThemeCard } from "@/components/settings/theme-card";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { profile, updateProfile, isUpdating } = useProfile();
  const { permission, supported, requestPermission } = useWebNotifications();
  const { isPro, plan, currentPeriodEnd } = useSubscription();

  return (
    <>
      <Header title="Settings" />

      <div className="p-6 max-w-lg mx-auto space-y-6">
        {/* Account */}
        <AccountCard user={user} onSignOut={signOut} />

        {/* Plan & Billing */}
        <PlanBillingCard plan={plan} isPro={isPro} currentPeriodEnd={currentPeriodEnd} />

        {/* Data Export / Import */}
        <DataCard user={user} />

        {/* Notifications */}
        {supported && (
          <NotificationsCard permission={permission} requestPermission={requestPermission} />
        )}

        {/* Localization */}
        <LocalizationCard profile={profile} isUpdating={isUpdating} updateProfile={updateProfile} />

        {/* Theme */}
        <ThemeCard theme={theme} setTheme={setTheme} />
      </div>
    </>
  );
}
