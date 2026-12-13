import Link from 'next/link';
import { notFound } from 'next/navigation';
import { personById } from '@/lib/family';
import { previewSections } from '@/lib/preview';
import { STATIONS } from '@/lib/stations';
import { getFamilyByOrgToken } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function PreviewPage({ params }: { params: Promise<{ orgToken: string; personId: string }> }) {
  const { orgToken, personId } = await params;
  const family = await getFamilyByOrgToken(orgToken);
  const person = family && personById(family, personId);
  if (!family || !person) notFound();
  const sections = person.status === 'ready' ? previewSections(person, STATIONS) : [];

  return (
    <>
      <header className="hero editorial-hero">
        <p className="eyebrow">
          <Link href={`/o/${orgToken}`}>← Organizer view</Link>
        </p>
        <h1>{person.name}&apos;s invite</h1>
        <p className="lede">
          This is what {person.name} sees{family.approved ? '' : ' once you approve'}. Secret Santa parts stay hidden,
          even from you.
        </p>
      </header>

      {sections.length === 0 ? (
        <section className="card festive parcel-note">
          <p className="eyebrow">Parcel status</p>
          {person.status === 'blocked' ? (
            <>
              <h2>The checker blocked this invite</h2>
              <ul className="reasons">
                {person.blockReasons?.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </>
          ) : (
            <>
              <h2>Not built yet</h2>
              <p>It builds once {person.name} has a line or answers their questions.</p>
            </>
          )}
        </section>
      ) : (
        sections.map((s, index) => {
          const Card = s.station.Card;
          return (
            <section className="invite-station preview-station station" key={s.station.id} aria-labelledby={`preview-${s.station.id}`}>
              <div className="invite-kicker">
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <p>{s.lead ? `Picked for ${person.name}` : 'More in their parcel'}</p>
              </div>
              <h2 id={`preview-${s.station.id}`}>
                <span aria-hidden="true">{s.station.emoji}</span> {s.station.title}
              </h2>
              {s.kind === 'masked' ? (
                <div className="masked">
                  <p className="eyebrow">Recipient only</p>
                  <p>Hidden, even from you. Only {person.name} sees this part.</p>
                </div>
              ) : (
                <Card output={s.output} family={family} person={person} full={false} />
              )}
            </section>
          );
        })
      )}
    </>
  );
}
