'use client';

import React from 'react';
import { FinverseProvider, useFinverse } from '@/components/FinverseProvider';
import LandingPage from '@/components/LandingPage';
import OnboardingModal from '@/components/OnboardingModal';
import AppShell from '@/components/AppShell';

function FinverseRootContent() {
  const { user, authReady, guestMode, profile } = useFinverse();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            FINVERSE
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Loading your finance learning workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return <LandingPage />;
  }

  return (
    <>
      <AppShell />
      {user && profile && !profile.onboardingCompleted && <OnboardingModal />}
    </>
  );
}

export default function HomePage() {
  return (
    <FinverseProvider>
      <FinverseRootContent />
    </FinverseProvider>
  );
}
