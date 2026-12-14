import { STATIONS } from '../../../lib/stations';
import { currentLead } from '../../../lib/personalization';
import type { Family, Person } from '../../../lib/types';

export function readyInviteStations(family: Family, person: Person, lead = currentLead(family, person)) {
  if (!family.approved || person.status !== 'ready') return [];

  const ready = STATIONS.filter((station) => person.stations?.[station.id]?.status === 'ready');
  return [
    ...ready.filter((station) => station.id === lead),
    ...ready.filter((station) => station.id !== lead),
  ];
}
