import Link from 'next/link';
import { notFound } from 'next/navigation';
import { stationById } from '@/lib/stations';
import { getByPersonToken } from '@/lib/store';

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
      <header className="hero">
        <p className="eyebrow">
          <Link href={`/p/${token}`}>← {person.name}&apos;s invite</Link>
        </p>
        <h1>
          <span aria-hidden="true">{station.emoji}</span> {station.title}
        </h1>
      </header>
      <section className="card station festive">
        <Card output={result.output} family={family} person={person} full />
      </section>
    </>
  );
}
