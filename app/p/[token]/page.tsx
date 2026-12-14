import Link from 'next/link';
import { notFound } from 'next/navigation';
import { rsvpAction } from '@/app/actions';
import { getByPersonToken } from '@/lib/store';
import { readyInviteStations } from './ready-stations';
import { inviteTheme } from './theme';
import { FamilyStrip } from './family-strip';
import { StationIcon } from './station-icons';
import { UnwrapInvite } from './unwrap-invite';

export const dynamic = 'force-dynamic';

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ thanks?: string; open?: string }>;
}) {
  const { token } = await params;
  const { thanks, open } = await searchParams;
  const found = await getByPersonToken(token);
  if (!found) notFound();
  const { family, person } = found;
  const results = person.stations ?? {};
  const ordered = readyInviteStations(family, person);

  if (ordered.length === 0) {
    return (
      <>
        <header className="hero editorial-hero">
          <p className="eyebrow">Christmas Factory</p>
          <h1>Hi {person.name}!</h1>
        </header>
        {thanks && (
          <p className="notice" role="status">
            Thanks, your answers are in.
          </p>
        )}
        <section className="card festive stack parcel-note">
          <div>
            <p className="eyebrow">Parcel status</p>
            <h2>Your invite is still being wrapped</h2>
          </div>
          {person.answers ? (
            <p>
              It shows up here once the organizer approves everyone&apos;s invites, so check back soon.
            </p>
          ) : (
            <p>Answer 3 quick questions so your Secret Santa knows what to get you. It takes under 30 seconds.</p>
          )}
          <Link className="btn primary" href={`/p/${token}/answer`}>
            {person.answers ? 'Change my answers' : 'Answer 3 questions'}
          </Link>
        </section>
      </>
    );
  }

  const rsvp = rsvpAction.bind(null, token);

  return (
    <UnwrapInvite
      name={person.name}
      theme={inviteTheme(family, person)}
      initialOpen={open === '1'}
      stationIds={ordered.map((station) => station.id)}
      streamUrl={`/p/${token}/unwrap`}
      aside={
        <>
          <section className="card festive invite-rsvp" aria-label="RSVP">
            {person.rsvp === 'yes' ? (
              <strong className="ok" role="status">You&apos;re in. See you at Christmas!</strong>
            ) : (
              <>
                <div>
                  <p className="eyebrow">RSVP</p>
                  <h2>Are you coming?</h2>
                </div>
                <form action={rsvp}>
                  <button className="btn primary" type="submit">I&apos;m in</button>
                </form>
              </>
            )}
          </section>
          <FamilyStrip family={family} currentId={person.id} />
        </>
      }
      tail={<p className="footer"><Link href={`/p/${token}/answer`}>Change my answers</Link></p>}
    >
      {ordered.map((s, index) => {
        const Card = s.Card;
        return (
          <section className={s.id === person.lead ? 'invite-station station lead' : 'invite-station station'} key={s.id} aria-labelledby={`station-${s.id}`}>
            <div className="invite-kicker">
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <p>{s.id === person.lead ? 'Picked for you' : 'More in your parcel'}</p>
            </div>
            <h2 id={`station-${s.id}`}>
              <StationIcon id={s.id} /> {s.title}
            </h2>
            <Card output={results[s.id].output} family={family} person={person} full={false} />
            <Link className="station-link" href={`/p/${token}/${s.id}`} prefetch={false}>Open {s.title.toLowerCase()} →</Link>
          </section>
        );
      })}
    </UnwrapInvite>
  );
}
