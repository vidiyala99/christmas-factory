import type { CardProps } from '../types';
import type { TreeOutput } from './generate';

const css = `
.tree-card { margin: 0; color: var(--ink); font-family: var(--body); text-align: center; container-type: inline-size; }
.tree-card figcaption { max-width: 46ch; margin: 0 auto 1.5rem; color: var(--muted); font-size: .9rem; }
.tree-card .tree-family { display: grid; gap: 1.75rem; }
.tree-card .tree-node { display: grid; justify-items: center; align-content: start; min-width: 0; overflow-wrap: anywhere; }
.tree-card .tree-center { padding-bottom: 1.5rem; border-bottom: 1px solid var(--line); }
.tree-card .tree-center .tree-name { color: var(--red); font-size: clamp(1.75rem, 4vw, 2.5rem); font-style: italic; letter-spacing: -.02em; }
.tree-card .tree-name { display: block; margin-top: .45rem; color: var(--ink); font: 650 1.05rem/1.15 var(--display); }
.tree-card .tree-role { display: block; margin-top: .25rem; color: var(--muted); font-size: .8rem; letter-spacing: .04em; text-transform: uppercase; }
.tree-card .tree-cord { display: block; width: 0; height: .7rem; margin: 0 auto; border-left: 1px solid var(--line); }
.tree-card .tree-members { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr)); gap: 1.25rem .35rem; margin: 0; padding: 0; list-style: none; }
@container (min-width: 36rem) {
  .tree-card .tree-family { grid-template-columns: minmax(14rem, .75fr) minmax(0, 1.6fr); align-items: center; gap: clamp(2rem, 5vw, 4rem); }
  .tree-card .tree-center { padding: 0 clamp(1.5rem, 4vw, 3rem) 0 0; border: 0; border-right: 1px solid var(--line); }
  .tree-card .tree-center .tree-name { font-size: clamp(1.75rem, 2.4vw, 2.25rem); overflow-wrap: normal; }
}
@media (prefers-reduced-motion: no-preference) {
  .tree-card .tree-center .tree-name { animation: tree-name-in calc(var(--dur, 320ms) + 100ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .tree-card .tree-members li { animation: tree-row-in var(--dur, 320ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .tree-card .tree-members li:nth-child(2) { animation-delay: var(--stagger, 60ms); }
  .tree-card .tree-members li:nth-child(3) { animation-delay: calc(var(--stagger, 60ms) + 35ms); }
  .tree-card .tree-members li:nth-child(n+4) { animation-delay: calc(var(--stagger, 60ms) + 60ms); }
}
@keyframes tree-name-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes tree-row-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.invite-station:has(.tree-card) .station-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--red); text-decoration-color: color-mix(in srgb, var(--red) 35%, transparent); }
.invite-station:has(.tree-card) .station-link:active { color: var(--red-dark); }
@media (hover: hover) and (pointer: fine) {
  .invite-station:has(.tree-card) .station-link:hover { color: var(--red-dark); text-decoration-color: currentColor; }
}
@media (prefers-reduced-motion: no-preference) {
  .invite-station:has(.tree-card) .station-link { transition: color 140ms ease, transform 140ms var(--ease-out, cubic-bezier(.23, 1, .32, 1)); }
  .invite-station:has(.tree-card) .station-link:active { transform: scale(.97); }
}
`;

function Ornament({ fill, featured = false }: { fill: string; featured?: boolean }) {
  const size = featured ? 72 : 46;
  return (
    <svg aria-hidden="true" viewBox="0 0 48 52" width={size} height={size + 5}>
      <path d="M24 9V2" stroke="var(--line)" strokeWidth="1.2" />
      <rect x="19" y="8" width="10" height="7" rx="2" fill="var(--gold)" />
      <circle cx="24" cy="32" r="18" fill={fill} stroke="var(--gold)" strokeWidth={featured ? 2 : 0.8} />
      <path d="M8 30c6 5 26 5 32 0M9 37c7 4 23 4 30 0" fill="none" stroke="var(--tissue)" strokeOpacity=".55" />
      <circle cx="17" cy="23" r="3" fill="var(--tissue)" opacity=".55" />
    </svg>
  );
}

export function TreeCard({ output }: CardProps<TreeOutput>) {
  const center = output.members.find(({ id }) => id === output.centerId);
  if (!center) return null;
  const others = output.members.filter(({ id }) => id !== center.id);

  return (
    <figure className="tree-card">
      <style href="tree-card" precedence="default">{css}</style>
      <figcaption>Everyone coming home, with family roles as noted by the organizer.</figcaption>
      <div className="tree-family">
        <div className="tree-node tree-center">
          <Ornament fill="var(--red)" featured />
          <strong className="tree-name">{center.name} (you)</strong>
          {center.relation && <small className="tree-role">{center.relation}</small>}
        </div>
        <ul role="list" aria-label="Other people coming home" className="tree-members">
          {others.map(({ id, name: memberName, relation }, i) => (
            <li className="tree-node" key={id}>
              <span aria-hidden="true" className="tree-cord" />
              <Ornament fill={['var(--green)', 'var(--gold)', 'var(--red)'][i % 3]} />
              <strong className="tree-name">{memberName}</strong>
              {relation && <small className="tree-role">{relation}</small>}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
