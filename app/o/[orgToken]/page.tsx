import Link from 'next/link';
import { notFound } from 'next/navigation';
import { approveAction, hideAction, rebuildBlockedAction } from '@/app/actions';
import familyLinkStyles from '@/app/family-link.module.css';
import { getFamilyByOrgToken, getFamilyClaim, storeKind } from '@/lib/store';
import { hasGatewayCredentials } from '@/lib/generate';
import { engagementSummary } from '@/lib/engagement';
import { currentLead } from '@/lib/personalization';
import { stationById } from '@/lib/stations';
import type { PersonStatus } from '@/lib/types';
import { ORGANIZER_STYLES } from '../organizer-styles';
import { AddPersonForm } from './add-person-form';
import { CopyLink } from './copy-link';
import { PersonEngagement } from './person-engagement';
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
  const openedCount = family.people.filter((p) => engagementSummary(p).openedAt).length;
  const addedCount = family.people.filter((p) => p.selfReported).length;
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
    <div className="cf-organizer">
      <style>{ORGANIZER_STYLES}</style>
      <header className="cf-org-hero">
        <div className="cf-org-heading">
          <div className="cf-org-topline">
            <Link href="/">Christmas Factory</Link>
            <span>Organizer view</span>
          </div>
          <h1>{family.people.length} people coming home</h1>
          <p className="lede">
            Share one family link so everyone can claim their own invite. Pages stay hidden until you approve them.
            You can&apos;t see who drew whom here either.
          </p>
        </div>
        <section className="cf-dispatch" aria-labelledby="dispatch-heading">
          <div className="cf-dispatch-main">
            <div>
              <h2 id="dispatch-heading">{family.approved ? 'Pages are revealed.' : 'Pages are hidden.'}</h2>
              <p className="hint">{family.approved ? 'The family link is ready to send.' : 'Review the invites, then reveal them when you’re ready.'}</p>
            </div>
            <ul className="cf-org-counts" aria-label="Invite status counts">
              {(['ready', 'answered', 'waiting', 'blocked'] as const).map((status) => (
                <li key={status}><strong>{counts[status] ?? 0}</strong><span>{status}</span></li>
              ))}
            </ul>
          </div>
          {family.approved ? (
            <form action={hide}>
              <button className="btn small" type="submit">Hide pages</button>
            </form>
          ) : (
            <form action={approve}>
              <button className="btn primary" type="submit">Approve and reveal</button>
            </form>
          )}
        </section>
      </header>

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
        <section className="cf-org-notice" aria-live="polite">
          <strong>{family.lastRebuild.reason}.</strong>{' '}
          {family.lastRebuild.rebuilt.length
            ? `Rebuilt ${family.lastRebuild.rebuilt.length} page${family.lastRebuild.rebuilt.length === 1 ? '' : 's'}: ${family.lastRebuild.rebuilt.map(nameOf).join(', ')}. Everyone else's page was left alone.`
            : 'No pages needed rebuilding yet (waiting on answers).'}
        </section>
      )}

      <div className="cf-org-layout">
        <section className="cf-org-panel organizer-roster" aria-labelledby="family-heading">
          <div className="cf-org-panel-heading">
            <h2 id="family-heading">Family engagement</h2>
            <p>{openedCount}/{family.people.length} opened · {addedCount} added</p>
          </div>
          <ul className="people">
            {family.people.map((p) => (
              <li key={p.id}>
                <div className="cf-person-head">
                  <div className="cf-person-identity">
                    <strong className="guest-name">{p.name}</strong>
                    <span className={`badge ${p.status}`}>{STATUS_LABEL[p.status]}</span>
                    {rebuilt.has(p.id) && <span className="badge rebuilt">rebuilt</span>}
                    {p.rsvp === 'yes' && <span className="badge rsvp">coming</span>}
                    {claimed.has(p.id) && <span className={`badge ${familyLinkStyles.claimedBadge}`}>claimed</span>}
                    {currentLead(family, p) && stationById(currentLead(family, p)!) && (
                      <span className="badge lead">opens with {stationById(currentLead(family, p)!)!.title}</span>
                    )}
                  </div>
                  <div className="cf-person-actions">
                    <Link className="btn small" href={`/o/${orgToken}/preview/${p.id}`}>Preview</Link>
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
                      .map((x) => <span key={x}>{x}</span>)}
                  </div>
                )}
                <PersonEngagement person={p} />
                {p.status === 'blocked' && p.blockReasons && (
                  <ul className="reasons">
                    {p.blockReasons.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          {(counts.blocked ?? 0) > 0 && (
            <form action={retry} className="cf-org-retry">
              <button className="btn small" type="submit">Retry blocked pages</button>
            </form>
          )}
        </section>

        <aside className="cf-org-aside">
          <section className="cf-org-panel cf-org-add organizer-add" aria-labelledby="add-heading">
            <h2 id="add-heading">Add someone</h2>
            <p className="hint">A late cousin? They slot into the draw and only one other page changes.</p>
            <AddPersonForm orgToken={orgToken} />
          </section>
          <p className="cf-org-privacy">
            <strong>Keep this link private.</strong>
            It is the organizer key. Secret Santa assignments stay hidden here, too.
          </p>
        </aside>
      </div>

      <p className="cf-org-footer">
        Storage: {storeKind() === 'blob' ? 'Vercel Blob' : 'local file'}
        {' · '}Writer: {hasGatewayCredentials() ? 'AI Gateway' : 'offline template'}
      </p>
    </div>
  );
}
