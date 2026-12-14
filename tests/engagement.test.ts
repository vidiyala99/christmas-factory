import { describe, expect, it } from 'vitest';
import { appendEngagement, engagementSummary, MAX_ENGAGEMENT_EVENTS } from '../lib/engagement';
import type { Person } from '../lib/types';

function person(): Person {
  return { id: 'p1', name: 'Ada', token: 'tokentokentoken', gifteeId: 'p2', status: 'ready' };
}

describe('engagement events', () => {
  it('summarizes opened sections, additions, and RSVP without request metadata', () => {
    const ada = person();
    appendEngagement(ada, { kind: 'open', section: 'invite', at: '2026-12-14T10:00:00.000Z' });
    appendEngagement(ada, { kind: 'open', section: 'plans', at: '2026-12-14T10:01:00.000Z' });
    appendEngagement(ada, { kind: 'open', section: 'plans', at: '2026-12-14T10:02:00.000Z' });
    appendEngagement(ada, { kind: 'addition', at: '2026-12-14T10:03:00.000Z' });
    appendEngagement(ada, { kind: 'rsvp', at: '2026-12-14T10:04:00.000Z' });

    expect(engagementSummary(ada)).toEqual({
      openedAt: '2026-12-14T10:00:00.000Z',
      lastActiveAt: '2026-12-14T10:04:00.000Z',
      sections: ['invite', 'plans'],
      addedAt: '2026-12-14T10:03:00.000Z',
      rsvpAt: '2026-12-14T10:04:00.000Z',
    });
    expect(JSON.stringify(ada.engagement)).not.toMatch(/ip|userAgent|user_agent/i);
  });

  it('bounds retained history per person', () => {
    const ada = person();
    for (let i = 0; i < MAX_ENGAGEMENT_EVENTS + 5; i++) {
      appendEngagement(ada, { kind: 'open', section: 'invite', at: `2026-12-14T10:${String(i).padStart(2, '0')}:00.000Z` });
    }
    expect(ada.engagement).toHaveLength(MAX_ENGAGEMENT_EVENTS);
    expect(ada.engagement?.[0].at).toBe('2026-12-14T10:05:00.000Z');
  });
});
