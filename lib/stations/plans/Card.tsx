import type { CardProps } from '../types';
import { activities } from './activities';
import type { PlansOutput } from './generate';

// Styles live in a <style> tag so the seed script can import the station registry through tsx.
const css = `
.plans-itinerary { color: var(--ink); font-family: var(--body); overflow-wrap: anywhere; container-type: inline-size; }
.plans-itinerary .plans-title { margin: 0; max-width: 18ch; color: var(--red); font: italic 650 clamp(2.25rem, 6vw, 4.5rem)/1 var(--display); letter-spacing: -.03em; text-wrap: balance; }
.plans-itinerary .plans-intro { margin: .85rem 0 1.75rem; color: var(--muted); font-size: .94rem; }
.plans-itinerary .plans-tickets { display: grid; list-style: none; margin: 0; padding: 0; border-bottom: 1px solid var(--line); }
.plans-itinerary .plans-ticket { --ticket-accent: var(--red); display: grid; grid-template-columns: clamp(3.5rem, 9vw, 5rem) minmax(0, 1fr); border-top: 1px solid var(--line); }
.plans-itinerary .plans-ticket:nth-child(even) { --ticket-accent: var(--green); }
.plans-itinerary .plans-stub { display: grid; align-content: start; justify-items: start; gap: .2rem; padding: 1.2rem .75rem 1.2rem 0; color: var(--ticket-accent); font-size: .75rem; font-weight: 700; letter-spacing: .1em; }
.plans-itinerary .plans-stub strong { font: 650 clamp(2rem, 5vw, 3rem)/1 var(--display); letter-spacing: -.02em; }
.plans-itinerary .plans-details { padding: 1.2rem 0 1.2rem clamp(1rem, 3vw, 1.75rem); border-left: 1px solid var(--line); }
.plans-itinerary .plans-details h4 { margin: 0 0 .5rem; color: var(--ink); font: 650 clamp(1.15rem, 2.5vw, 1.5rem)/1.2 var(--display); }
.plans-itinerary .plans-details h4 em { color: var(--ticket-accent); }
.plans-itinerary .plans-details p { margin: 0; max-width: 48ch; color: var(--muted); font-size: .9rem; line-height: 1.5; }
.plans-itinerary .plans-details .plans-invite { margin-top: .75rem; padding-top: .65rem; border-top: 1px solid var(--line); color: var(--green); font-size: .84rem; }
@container (min-width: 50rem) {
  .plans-itinerary .plans-tickets { grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); border-bottom: 0; }
  .plans-itinerary .plans-ticket { grid-template-columns: 3.75rem minmax(0, 1fr); border-bottom: 1px solid var(--line); }
  .plans-itinerary .plans-ticket + .plans-ticket { border-left: 1px solid var(--line); }
  .plans-itinerary .plans-ticket + .plans-ticket .plans-stub { padding-left: 1rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .plans-itinerary .plans-title { animation: plans-title-in calc(var(--dur, 320ms) + 100ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .plans-itinerary .plans-ticket { animation: plans-row-in var(--dur, 320ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .plans-itinerary .plans-ticket:nth-child(2) { animation-delay: var(--stagger, 60ms); }
  .plans-itinerary .plans-ticket:nth-child(n+3) { animation-delay: calc(var(--stagger, 60ms) + 40ms); }
}
@keyframes plans-title-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes plans-row-in { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
.invite-station:has(.plans-itinerary) .station-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--red); text-decoration-color: color-mix(in srgb, var(--red) 35%, transparent); }
.invite-station:has(.plans-itinerary) .station-link:active { color: var(--red-dark); }
@media (hover: hover) and (pointer: fine) {
  .invite-station:has(.plans-itinerary) .station-link:hover { color: var(--red-dark); text-decoration-color: currentColor; }
}
@media (prefers-reduced-motion: no-preference) {
  .invite-station:has(.plans-itinerary) .station-link { transition: color 140ms ease, transform 140ms var(--ease-out, cubic-bezier(.23, 1, .32, 1)); }
  .invite-station:has(.plans-itinerary) .station-link:active { transform: scale(.97); }
}
`;

export function PlansCard({ output, family }: CardProps<PlansOutput>) {
  const names = new Map(family.people.map(({ id, name }) => [id, name]));
  return (
    <div className="plans-itinerary">
      <style href="plans-card" precedence="default">{css}</style>
      <h3 className="plans-title">Christmas visit itinerary</h3>
      <p className="plans-intro">A few ideas for your time together.</p>
      <ol className="plans-tickets" role="list">
        {output.plans.map(({ activity, interest, companionIds }, i) => (
          <li className="plans-ticket" data-plans-ticket key={activity}>
            <div className="plans-stub" aria-hidden="true"><span>STOP</span><strong>{String(i + 1).padStart(2, '0')}</strong></div>
            <div className="plans-details">
              <h4>{activities[activity].title}: <em>{interest}</em></h4>
              <p>{activities[activity].detail}</p>
              <p className="plans-invite" data-plans-companions><strong>Invite:</strong> {companionIds.map((id) => names.get(id)).join(', ')}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
