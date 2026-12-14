'use client';

import { useEffect } from 'react';

export function EngagementTracker({ token, section }: { token: string; section: string }) {
  useEffect(() => {
    void fetch(`/p/${token}/engagement`, {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section }),
    }).catch(() => {
      // Analytics must never prevent someone from reading their invite.
    });
  }, [token, section]);

  return null;
}
