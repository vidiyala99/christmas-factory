import { engagementSummary } from '@/lib/engagement';
import { stationById } from '@/lib/stations';
import type { Person } from '@/lib/types';

function formatTime(at: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC',
  }).format(new Date(at));
}

function sectionLabel(id: string): string {
  if (id === 'invite') return 'Invite';
  if (id === 'answer') return 'Add / answers';
  return stationById(id)?.title ?? id;
}

export function PersonEngagement({ person }: { person: Person }) {
  const summary = engagementSummary(person);
  const explored = summary.sections.filter((id) => id !== 'invite');
  const additions = person.selfReported;
  const interests = additions ? [...new Set([...additions.likes, additions.interests, ...additions.diet])].filter(Boolean) : [];

  return (
    <div className="cf-person-engagement" aria-label={`${person.name}'s engagement`}>
      <div className="cf-engagement-badges">
        {summary.openedAt ? <span className="badge opened">opened</span> : <span className="badge not-opened">not opened yet</span>}
        {explored.length > 0 && <span className="badge explored">explored {explored.length} {explored.length === 1 ? 'section' : 'sections'}</span>}
        {additions && <span className="badge added">added details</span>}
      </div>
      {summary.openedAt && (
        <p className="cf-engagement-meta">
          Opened <time dateTime={summary.openedAt}>{formatTime(summary.openedAt)} UTC</time>
          {explored.length > 0 && <> · {explored.map(sectionLabel).join(', ')}</>}
        </p>
      )}
      {additions && (
        <div className="cf-self-reported">
          <p className="eyebrow">Added by {person.name}</p>
          {interests.length > 0 && (
            <div className="profile-chips" aria-label={`What ${person.name} added`}>
              {interests.map((item) => <span key={item}>{item}</span>)}
            </div>
          )}
          {additions.giftIdeas && <p className="cf-gift-ideas"><strong>Gift ideas:</strong> {additions.giftIdeas}</p>}
        </div>
      )}
    </div>
  );
}
