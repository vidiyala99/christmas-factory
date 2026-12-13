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
      <header className="hero">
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
        <section className="card festive">
          {person.status === 'blocked' ? (
            <>
              <p>The checker blocked this invite:</p>
              <ul className="reasons">
                {person.blockReasons?.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </>
          ) : (
            <p>Not built yet. It builds once {person.name} has a line or answers their questions.</p>
          )}
        </section>
      ) : (
        sections.map((s) => {
          const Card = s.station.Card;
          return (
            <section className={`card station${s.lead ? ' lead' : ''}`} key={s.station.id} aria-label={s.station.title}>
              <div className="spread">
                <h2>
                  <span aria-hidden="true">{s.station.emoji}</span> {s.station.title}
                </h2>
                {s.lead && <span className="badge lead">Picked for {person.name}</span>}
              </div>
              {s.kind === 'masked' ? (
                <p className="masked">Hidden, even from you. Only {person.name} sees this part.</p>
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
