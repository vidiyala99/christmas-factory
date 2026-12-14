import type { EngagementEvent, Person } from './types';

export const MAX_ENGAGEMENT_EVENTS = 100;

export function appendEngagement(person: Person, event: EngagementEvent): void {
  person.engagement = [...(person.engagement ?? []), event].slice(-MAX_ENGAGEMENT_EVENTS);
}

export function engagementSummary(person: Person) {
  const events = person.engagement ?? [];
  const opens = events.filter((event) => event.kind === 'open');
  const latest = (kind: EngagementEvent['kind']) => events.findLast((event) => event.kind === kind)?.at;
  return {
    openedAt: opens[0]?.at,
    lastActiveAt: events.at(-1)?.at,
    sections: [...new Set(opens.map((event) => event.section))],
    addedAt: latest('addition'),
    rsvpAt: latest('rsvp'),
  };
}
