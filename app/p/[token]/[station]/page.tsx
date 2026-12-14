import Link from 'next/link';
import { notFound } from 'next/navigation';
import { stationById } from '@/lib/stations';
import { StationIcon } from '../station-icons';
import { getByPersonToken } from '@/lib/store';
import { EngagementTracker } from '../engagement-tracker';

export const dynamic = 'force-dynamic';

export default async function StationPage({ params }: { params: Promise<{ token: string; station: string }> }) {
  const { token, station: id } = await params;
  const found = await getByPersonToken(token);
  const station = stationById(id);
  if (!found || !station) notFound();
  const { family, person } = found;
  const result = person.stations?.[id];
  if (!family.approved || person.status !== 'ready' || result?.status !== 'ready') notFound();
  const Card = station.Card;

  return (
    <>
      <EngagementTracker token={token} section={station.id} />
      <header className="hero editorial-hero">
        <p className="eyebrow">
          <Link href={`/p/${token}?open=1#invite-contents`}>← {person.name}&apos;s invite</Link>
        </p>
        <h1>
          <StationIcon id={station.id} /> {station.title}
        </h1>
        <p className="lede">A little more from your Christmas parcel.</p>
      </header>
      <section className="invite-station station station-detail">
        <Card output={result.output} family={family} person={person} full />
      </section>
    </>
  );
}
