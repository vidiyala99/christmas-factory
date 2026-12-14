import { personById } from '../../family';
import type { CardProps } from '../types';
import { catalog } from './catalog';
import { checkShopping } from './check';
import type { ShoppingPlan } from './input';

const css = `
.shopping-card { display: grid; gap: 1.5rem; color: var(--ink); font-family: var(--body); font-variant-numeric: tabular-nums; container-type: inline-size; }
.shopping-card .shopping-header { max-width: 60rem; }
.shopping-card .shopping-privacy { margin: 0 0 .65rem; color: var(--green); font: 1.05rem/1.2 var(--hand); }
.shopping-card .shopping-title { margin: 0; color: var(--ink); font-family: var(--body); }
.shopping-card .shopping-title > span { display: block; margin-bottom: .35rem; color: var(--muted); font-size: .9rem; font-weight: 500; }
.shopping-card .shopping-title em { display: block; max-width: 13ch; color: var(--red); font: italic 650 clamp(3.25rem, 10vw, 6rem)/.94 var(--display); letter-spacing: -.035em; text-wrap: balance; overflow-wrap: anywhere; }
.shopping-card .shopping-note { margin: .85rem 0 0; color: var(--muted); font-size: .88rem; }
.shopping-card .shopping-items { list-style: none; margin: 0; padding: 0; border-bottom: 1px solid var(--line); }
.shopping-card .shopping-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1rem; align-items: start; padding: 1.15rem 0; border-top: 1px solid var(--line); }
.shopping-card .shopping-item h4 { margin: 0 0 .3rem; color: var(--ink); font: 650 1.12rem/1.25 var(--display); }
.shopping-card .shopping-item p { margin: 0; color: var(--muted); font-size: .88rem; }
.shopping-card .shopping-price { color: var(--green); font: 650 1.35rem/1 var(--display); white-space: nowrap; }
.shopping-card .shopping-summary { align-self: end; margin: 0; }
.shopping-card .shopping-summary[data-over='true'] .shopping-summary-line strong { color: var(--red); }
.shopping-card .shopping-meter[data-over='true'] > span { background: var(--red); }
.shopping-card .shopping-summary-line { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: .3rem 1rem; margin: 0 0 .65rem; color: var(--green); }
.shopping-card .shopping-summary-line strong { color: var(--ink); font: 650 clamp(1.35rem, 3vw, 1.8rem)/1.15 var(--display); }
.shopping-card .shopping-summary-line span { color: var(--muted); font-size: .86rem; }
.shopping-card .shopping-meter { height: .45rem; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--green) 16%, transparent); }
.shopping-card .shopping-meter > span { display: block; width: 100%; height: 100%; border-radius: inherit; background: var(--green); transform-origin: left center; }
.invite-station:has(.shopping-card) .station-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--red); text-decoration-color: color-mix(in srgb, var(--red) 35%, transparent); }
.invite-station:has(.shopping-card) .station-link:active { color: var(--red-dark); }
@container (min-width: 36rem) {
  .shopping-card { grid-template-columns: minmax(0, 1.55fr) minmax(13rem, .65fr); column-gap: clamp(2rem, 5vw, 4.5rem); }
  .shopping-card .shopping-header { grid-column: 1 / -1; padding-bottom: 1rem; border-bottom: 1px solid var(--line); }
  .shopping-card .shopping-items { grid-column: 1; }
  .shopping-card .shopping-summary { grid-column: 2; padding-bottom: 1rem; }
}
@media (hover: hover) and (pointer: fine) {
  .invite-station:has(.shopping-card) .station-link:hover { color: var(--red-dark); text-decoration-color: currentColor; }
}
@media (prefers-reduced-motion: no-preference) {
  .invite-station:has(.shopping-card) .station-link { transition: color 140ms ease, transform 140ms var(--ease-out, cubic-bezier(.23, 1, .32, 1)), text-decoration-color 140ms ease; }
  .invite-station:has(.shopping-card) .station-link:active { transform: scale(.97); }
  .shopping-card .shopping-title em { animation: shopping-name-in calc(var(--dur, 320ms) + 120ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .shopping-card .shopping-item { animation: shopping-row-in var(--dur, 320ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .shopping-card .shopping-item:nth-child(2) { animation-delay: var(--stagger, 60ms); }
  .shopping-card .shopping-item:nth-child(n+3) { animation-delay: calc(var(--stagger, 60ms) + 40ms); }
}
@keyframes shopping-name-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes shopping-row-in { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 420px) {
  .shopping-card .shopping-title em { font-size: clamp(3rem, 15vw, 4.4rem); }
}
`;

export function ShoppingCard({ output, family, person }: CardProps<ShoppingPlan>) {
  if (!checkShopping(output, { family, personId: person.id }).ok) return null;
  const giftee = personById(family, output.gifteeId);
  const budget = person.answers?.budget ?? 0;
  const overBudget = budget > 0 && output.total > budget;
  const meterScale = budget > 0 ? Math.min(1, Math.max(0, output.total / budget)) : 0;
  return (
    <div className="shopping-card">
      <style href="shopping-card" precedence="default">{css}</style>
      <header className="shopping-header">
        <p className="shopping-privacy">North Pole · Private list</p>
        <h3 className="shopping-title"><span>Gift list for</span><em>{giftee?.name}</em></h3>
        <p className="shopping-note">Just for you. Prices are estimates in USD.</p>
      </header>
      <ul aria-label="Shopping items" role="list" className="shopping-items">
        {output.itemIds.map((id) => {
          const item = catalog.get(id)!;
          return (
            <li className="shopping-item" key={id}>
              <div>
                <h4>{item.title}</h4>
                <p>Where to buy: {item.shop}</p>
              </div>
              <span className="shopping-price">${item.price}</span>
            </li>
          );
        })}
      </ul>
      <div className="shopping-summary" data-over={overBudget || undefined}>
        <p className="shopping-summary-line">
          <strong>Estimated total: ${output.total}</strong>
          <span>of ${person.answers?.budget} budget</span>
        </p>
        {budget > 0 && (
          <div className="shopping-meter" data-over={overBudget || undefined} role="meter" aria-label="Estimated total against budget" aria-valuemin={0} aria-valuemax={budget} aria-valuenow={Math.min(output.total, budget)} aria-valuetext={`$${output.total} of $${budget} budget`}>
            <span style={{ transform: `scaleX(${meterScale})` }} />
          </div>
        )}
      </div>
    </div>
  );
}
