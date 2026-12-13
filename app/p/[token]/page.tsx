import Link from 'next/link';
import { notFound } from 'next/navigation';
import { rsvpAction } from '@/app/actions';
import { STATIONS } from '@/lib/stations';
import { getByPersonToken } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ thanks?: string }>;
}) {
  const { token } = await params;
  const { thanks } = await searchParams;
  const found = await getByPersonToken(token);
  if (!found) notFound();
  const { family, person } = found;
  const results = person.stations ?? {};
  const ready = STATIONS.filter((s) => results[s.id]?.status === 'ready');

  if (!family.approved || person.status !== 'ready' || ready.length === 0) {
    return (
      <>
        <header className="hero">
          <p className="eyebrow">Christmas Factory</p>
          <h1>Hi {person.name}!</h1>
        </header>
        {thanks && (
          <p className="notice" role="status">
            Thanks, your answers are in.
          </p>
        )}
        <section className="card festive stack">
          {person.answers ? (
            <p>
              Your invite is being wrapped. It shows up here once the organizer approves everyone&apos;s invites, so
              check back soon.
            </p>
          ) : (
            <p>Answer 3 quick questions so your Secret Santa knows what to get you. It takes under 30 seconds.</p>
          )}
          <Link className="btn primary" href={`/p/${token}/answer`} style={{ textAlign: 'center', textDecoration: 'none' }}>
            {person.answers ? 'Change my answers' : 'Answer 3 questions'}
          </Link>
        </section>
      </>
    );
  }

  const ordered = [...ready.filter((s) => s.id === person.lead), ...ready.filter((s) => s.id !== person.lead)];
  const rsvp = rsvpAction.bind(null, token);

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Christmas Factory</p>
        <h1>{person.name}, you&apos;re coming home.</h1>
        <p className="lede">Your invite was made just for you. Open each part below.</p>
      </header>

      <section className="card festive spread" aria-label="RSVP">
        {person.rsvp === 'yes' ? (
          <strong className="ok">You&apos;re in. See you at Christmas!</strong>
        ) : (
          <>
            <span>Are you coming?</span>
            <form action={rsvp}>
              <button className="btn primary" type="submit">
                I&apos;m in
              </button>
            </form>
          </>
        )}
      </section>

      {ordered.map((s) => {
        const Card = s.Card;
        return (
          <section className={`card station${s.id === person.lead ? ' lead' : ''}`} key={s.id} aria-label={s.title}>
            <div className="spread">
              <h2>
                <span aria-hidden="true">{s.emoji}</span> {s.title}
              </h2>
              {s.id === person.lead && ready.length > 1 && <span className="badge lead">Picked for you</span>}
            </div>
            <Card output={results[s.id].output} family={family} person={person} full={false} />
            <p style={{ marginBottom: 0 }}>
              <Link href={`/p/${token}/${s.id}`}>Open {s.title.toLowerCase()} →</Link>
            </p>
          </section>
        );
      })}

      <p className="footer">
        <Link href={`/p/${token}/answer`}>Change my answers</Link>
      </p>
    </>
  );
}
