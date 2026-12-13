import type { CardProps } from '../types';
import { activities } from './activities';
import type { PlansOutput } from './generate';

// Styles live in a <style> tag, not a CSS module: scripts/seed.ts imports the station registry
// through tsx, which cannot parse CSS imports.
const css = `
.plans-itinerary {
  --plans-red: #a3172b;
  --plans-pine: #1d4a37;
  --plans-ink: #2b1b15;
  --plans-muted: #5f4a3e;
  --plans-serif: var(--display, Georgia, serif);
  container-type: inline-size;
  overflow-wrap: anywhere;
  margin-block: 1rem;
}
.plans-kicker {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 0 0.3rem;
  color: var(--plans-red);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}
.plans-kicker::after {
  content: '';
  flex: 1;
  border-top: 1px solid #d8b9a4;
}
.plans-intro {
  color: var(--plans-muted);
  margin: 0 0 1rem;
  font-size: 0.96rem;
}
.plans-tickets {
  display: grid;
  gap: 0.85rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.plans-ticket {
  --ticket-accent: var(--plans-red);
  --stub-paper: #f5e6d3;
  display: grid;
  grid-template-columns: clamp(3.1rem, 12vw, 4.4rem) minmax(0, 1fr);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border: 1px solid #d6c2a9;
  border-radius: 0.6rem;
  background: #fbf5ea;
  color: var(--plans-ink);
  box-shadow: 0 0.35rem 0.8rem -0.65rem #593221;
}
.plans-ticket:nth-child(even) {
  --ticket-accent: var(--plans-pine);
  --stub-paper: #e7eddb;
}
.plans-stub {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 0.18rem;
  padding: 0.75rem 0.25rem;
  border-right: 1px dashed #ae957a;
  color: var(--ticket-accent);
  background: radial-gradient(circle, #cdb592 0.65px, transparent 0.95px) 0 0 / 9px 9px, var(--stub-paper);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}
.plans-stub strong {
  font: 700 clamp(1.3rem, 5vw, 2rem)/1 var(--plans-serif);
  letter-spacing: 0;
}
.plans-star {
  font-size: 0.8rem;
}
.plans-details {
  padding: clamp(0.8rem, 3.6vw, 1.3rem);
}
.plans-details h3 {
  font: 700 clamp(1.08rem, 4.2vw, 1.45rem)/1.2 var(--plans-serif);
  margin: 0 0 0.35rem;
}
.plans-details h3 em {
  color: var(--ticket-accent);
}
.plans-details p {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.45;
  color: var(--plans-muted);
}
.plans-details .plans-invite {
  margin-top: 0.65rem;
  padding-top: 0.55rem;
  border-top: 1px dashed #c9b198;
  color: var(--plans-pine);
  font-size: 0.8rem;
}
@container (min-width: 32rem) {
  .plans-tickets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .plans-ticket:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}
`;

export function PlansCard({ output, family }: CardProps<PlansOutput>) {
  const names = new Map(family.people.map(({ id, name }) => [id, name]));
  return (
    <div className="plans-itinerary">
      <style>{css}</style>
      <p className="plans-kicker">Christmas visit itinerary</p>
      <p className="plans-intro">A few ideas for your time together.</p>
      <ol className="plans-tickets" role="list">
        {output.plans.map(({ activity, interest, companionIds }, i) => (
          <li className="plans-ticket" data-plans-ticket key={activity}>
            <div className="plans-stub" aria-hidden="true">
              <span>STOP</span>
              <strong>{String(i + 1).padStart(2, '0')}</strong>
              <span className="plans-star">✦</span>
            </div>
            <div className="plans-details">
              <h3>{activities[activity].title}: <em>{interest}</em></h3>
              <p>{activities[activity].detail}</p>
              <p className="plans-invite" data-plans-companions>
                <strong>Invite:</strong> {companionIds.map((id) => names.get(id)).join(', ')}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
