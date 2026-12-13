import Link from 'next/link';
import { notFound } from 'next/navigation';
import { approveAction, hideAction, rebuildBlockedAction } from '@/app/actions';
import familyLinkStyles from '@/app/family-link.module.css';
import { getFamilyByOrgToken, getFamilyClaim, storeKind } from '@/lib/store';
import { hasGatewayCredentials } from '@/lib/generate';
import { stationById } from '@/lib/stations';
import type { PersonStatus } from '@/lib/types';
import { AddPersonForm } from './add-person-form';
import { CopyLink } from './copy-link';
import { resetClaimAction } from './reset-claim-action';

export const dynamic = 'force-dynamic';

const STATUS_LABEL: Record<PersonStatus, string> = {
  waiting: 'waiting',
  answered: 'answered',
  ready: 'page ready',
  blocked: 'blocked',
};

export default async function OrganizerPage({ params }: { params: Promise<{ orgToken: string }> }) {
  const { orgToken } = await params;
  const family = await getFamilyByOrgToken(orgToken);
  if (!family) notFound();

  const claimed = new Set((await Promise.all(family.people.map(async (p) =>
    (await getFamilyClaim(family.id, p.id)) ? p.id : null,
  ))).filter(Boolean));
  const counts = family.people.reduce(
    (acc, p) => ({ ...acc, [p.status]: (acc[p.status] ?? 0) + 1 }),
    {} as Partial<Record<PersonStatus, number>>,
  );
  const rebuilt = new Set(family.lastRebuild?.rebuilt ?? []);
  const nameOf = (id: string) => family.people.find((p) => p.id === id)?.name ?? '?';
  const approve = approveAction.bind(null, orgToken);
  const hide = hideAction.bind(null, orgToken);
  const retry = rebuildBlockedAction.bind(null, orgToken);

  return (
    <>
      <header className="hero editorial-hero">
        <p className="eyebrow">Christmas Factory · Organizer view</p>
        <h1>{family.people.length} people coming home</h1>
        <p className="lede">
          Share one family link so everyone can claim their own invite. Pages stay hidden until you approve them.
          You can&apos;t see who drew whom here either.
        </p>
      </header>

      <section className="card festive packing-desk">
        <div className="spread">
          <div>
            <p className="eyebrow">Dispatch desk</p>
            <h2>{family.approved ? 'Pages are revealed.' : 'Pages are hidden.'}</h2>
            <p className="hint" style={{ margin: 0 }}>
              {counts.ready ?? 0} ready · {counts.answered ?? 0} answered · {counts.waiting ?? 0} waiting ·{' '}
              {counts.blocked ?? 0} blocked
            </p>
          </div>
          {family.approved ? (
            <form action={hide}>
              <button className="btn small" type="submit">
                Hide pages
              </button>
            </form>
          ) : (
            <form action={approve}>
              <button className="btn primary" type="submit">
                Approve and reveal
              </button>
            </form>
          )}
        </div>
      </section>

      {family.approved && (
        <section className="card festive spread">
          <div>
            <h2>One link for the whole family</h2>
            <p className="hint" style={{ margin: 0 }}>Send it to the group so everyone can pick their own name.</p>
          </div>
          <CopyLink path={`/f/${family.id}`} label="Copy family link" />
        </section>
      )}

      {family.lastRebuild && (
        <section className="notice" aria-live="polite">
          <strong>{family.lastRebuild.reason}.</strong>{' '}
          {family.lastRebuild.rebuilt.length
            ? `Rebuilt ${family.lastRebuild.rebuilt.length} page${family.lastRebuild.rebuilt.length === 1 ? '' : 's'}: ${family.lastRebuild.rebuilt.map(nameOf).join(', ')}. Everyone else's page was left alone.`
            : 'No pages needed rebuilding yet (waiting on answers).'}
        </section>
      )}

      <section className="card organizer-card organizer-roster">
        <p className="eyebrow">The guest list</p>
        <h2>Family</h2>
        <ul className="people">
          {family.people.map((p) => (
            <li key={p.id}>
              <div className="spread">
                <div className="row">
                  <strong className="guest-name">{p.name}</strong>
                  <span className={`badge ${p.status}`}>{STATUS_LABEL[p.status]}</span>
                  {rebuilt.has(p.id) && <span className="badge rebuilt">rebuilt</span>}
                  {p.rsvp === 'yes' && <span className="badge rsvp">coming</span>}
                  {claimed.has(p.id) && <span className={`badge ${familyLinkStyles.claimedBadge}`}>claimed</span>}
                  {p.lead && stationById(p.lead) && (
                    <span className="badge lead">
                      opens with {stationById(p.lead)!.emoji} {stationById(p.lead)!.title}
                    </span>
                  )}
                </div>
                <div className="row">
                  <Link className="btn small" href={`/o/${orgToken}/preview/${p.id}`}>
                    Preview
                  </Link>
                  <CopyLink path={`/p/${p.token}`} />
                  {claimed.has(p.id) && (
                    <form action={resetClaimAction.bind(null, orgToken, p.id)}>
                      <button type="submit" className={`btn small ${familyLinkStyles.resetButton}`} aria-label={`Reset claim for ${p.name}`}>Reset claim</button>
                    </form>
                  )}
                </div>
              </div>
              {p.profile && (
                <div className="profile-chips" aria-label={`What you told us about ${p.name}`}>
                  {[...p.profile.interests, ...p.profile.diet, p.profile.relation, p.profile.dish, `$${p.profile.budget}`]
                    .filter(Boolean)
                    .map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                </div>
              )}
              {p.status === 'blocked' && p.blockReasons && (
                <ul className="reasons">
                  {p.blockReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        {(counts.blocked ?? 0) > 0 && (
          <form action={retry} style={{ marginTop: 12 }}>
            <button className="btn small" type="submit">
              Retry blocked pages
            </button>
          </form>
        )}
      </section>

      <section className="card organizer-card organizer-add">
        <p className="eyebrow">One more parcel</p>
        <h2>Add someone</h2>
        <p className="hint">A late cousin? They slot into the draw and only one other page changes.</p>
        <AddPersonForm orgToken={orgToken} />
      </section>

      <p className="footer">
        Keep this link private: it is the organizer key. Storage: {storeKind() === 'blob' ? 'Vercel Blob' : 'local file'}
        {' · '}Writer: {hasGatewayCredentials() ? 'AI Gateway' : 'offline template'}
      </p>
    </>
  );
}
