'use client';

import { useEffect, useTransition } from 'react';
import { recordEngagementAction } from '@/app/actions';

export function EngagementTracker({ token, section }: { token: string; section: string }) {
  const [, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      try {
        await recordEngagementAction(token, section);
      } catch {
        // Analytics must never prevent someone from reading their invite.
      }
    });
  }, [token, section, startTransition]);

  return null;
}
