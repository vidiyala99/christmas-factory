import type { Station } from './stations/types';
import type { Person } from './types';

/** Stations that reveal who the person is buying for. The organizer preview never renders their output. */
export const SECRET_STATIONS = new Set(['santa', 'shopping']);

export type PreviewSection = { station: Station; lead: boolean } & (
  | { kind: 'shown'; output: unknown }
  | { kind: 'masked' }
);

/** The person's ready sections in invite order (lead first), with secret ones masked. */
export function previewSections(person: Person, stations: Station[]): PreviewSection[] {
  const ready = stations.filter((s) => person.stations?.[s.id]?.status === 'ready');
  const ordered = [...ready.filter((s) => s.id === person.lead), ...ready.filter((s) => s.id !== person.lead)];
  return ordered.map((station) => {
    const lead = station.id === person.lead && ready.length > 1;
    return SECRET_STATIONS.has(station.id)
      ? { station, lead, kind: 'masked' }
      : { station, lead, kind: 'shown', output: person.stations![station.id].output };
  });
}
