import { personById } from '../../family';
import { ORGANIZER_ID, type Page } from '../../types';
import type { CardProps } from '../types';

// Inline styles keep the station registry importable by the tsx seed script.
const css = `
.santa-card { color: var(--ink); font-family: var(--body); container-type: inline-size; }
.invite[data-theme] .invite-station .santa-card .giftee,
.invite-station .santa-card .giftee, .santa-card .giftee {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .5rem 1rem;
  margin: 0; padding: 0 0 clamp(1.5rem, 4vw, 2.5rem); text-align: left;
  color: var(--ink); background: transparent; border: 0; border-bottom: 1px solid var(--line); border-radius: 0;
}
.santa-card .giftee > p { margin: 0; color: var(--muted); font-size: .9rem; }
.santa-card .giftee > p:last-child { grid-column: 2; grid-row: 1; align-self: start; text-align: right; }
.invite[data-theme] .invite-station .santa-card .giftee .name,
.invite-station .santa-card .giftee .name, .santa-card .giftee .name {
  grid-column: 1 / -1; grid-row: 2; margin: 0; max-width: 12ch;
  color: var(--red); font: italic 650 clamp(3.25rem, 10vw, 6rem)/.94 var(--display);
  letter-spacing: -.035em; text-transform: none; text-wrap: balance; overflow-wrap: anywhere;
}
.santa-card .santa-gifts { display: grid; gap: 1.25rem; padding-top: 1.5rem; }
.santa-card .santa-gifts-heading h3 { margin: 0 0 .45rem; color: var(--ink); font: 650 clamp(1.5rem, 3vw, 2.25rem)/1.08 var(--display); letter-spacing: -.02em; }
.santa-card .santa-gifts-heading .hint { max-width: 44ch; margin: 0; color: var(--muted); }
.santa-card .santa-gift-list { list-style: none; margin: 0; padding: 0; }
.invite-station .santa-card .gift, .santa-card .gift {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1rem; align-items: start;
  padding: 1.15rem 0; border: 0; border-top: 1px solid var(--line);
}
.invite-station .santa-card .gift:last-child, .santa-card .gift:last-child { border-bottom: 1px solid var(--line); }
.santa-card .gift h3 { margin: 0 0 .35rem; color: var(--ink); font: 650 1.12rem/1.25 var(--display); }
.santa-card .gift p { margin: 0; max-width: 58ch; color: var(--muted); font-size: .94rem; }
.invite-station .santa-card .price, .santa-card .price { color: var(--green); font: 650 1.35rem/1 var(--display); font-variant-numeric: tabular-nums; }
.santa-card .santa-memories { margin-top: 2rem; }
.santa-card .santa-memories > h3 { margin: 0 0 .75rem; color: var(--ink); font: 650 1.6rem/1.15 var(--display); }
.invite-station .santa-card .memory-card, .santa-card .memory-card {
  margin: 0; padding: 1rem 0; background: transparent; border: 0; border-top: 1px solid var(--line); border-radius: 0; box-shadow: none;
}
.santa-card .memory-card .quote { margin: 0; max-width: 54ch; color: var(--ink); font: italic 500 1.2rem/1.45 var(--display); }
.santa-card .memory-card .cite { margin: .35rem 0 0; color: var(--muted); font: 1.05rem/1.2 var(--hand); }
.invite-station:has(.santa-card) .station-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--red); text-decoration-color: color-mix(in srgb, var(--red) 35%, transparent); }
.invite-station:has(.santa-card) .station-link:active { color: var(--red-dark); }
@container (min-width: 36rem) {
  .santa-card .santa-gifts { grid-template-columns: minmax(12rem, .72fr) minmax(0, 1.5fr); gap: clamp(2rem, 5vw, 4.5rem); padding-top: 2rem; }
  .santa-card .santa-gift-list { margin-top: -.65rem; }
}
@media (hover: hover) and (pointer: fine) {
  .invite-station:has(.santa-card) .station-link:hover { color: var(--red-dark); text-decoration-color: currentColor; }
}
@media (prefers-reduced-motion: no-preference) {
  .invite-station:has(.santa-card) .station-link { transition: color 140ms ease, transform 140ms var(--ease-out, cubic-bezier(.23, 1, .32, 1)), text-decoration-color 140ms ease; }
  .invite-station:has(.santa-card) .station-link:active { transform: scale(.97); }
  .santa-card .giftee .name { animation: santa-name-in calc(var(--dur, 320ms) + 120ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .santa-card .gift { animation: santa-row-in var(--dur, 320ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .santa-card .gift:nth-child(2) { animation-delay: var(--stagger, 60ms); }
  .santa-card .gift:nth-child(n+3) { animation-delay: calc(var(--stagger, 60ms) + 40ms); }
}
@keyframes santa-name-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes santa-row-in { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 420px) {
  .santa-card .giftee > p:last-child { grid-column: 1 / -1; grid-row: 3; text-align: left; }
  .invite[data-theme] .invite-station .santa-card .giftee .name,
.invite-station .santa-card .giftee .name, .santa-card .giftee .name { font-size: clamp(3rem, 15vw, 4.4rem); }
}
`;

export function SantaCard({ output: page, family, person }: CardProps<Page>) {
  const memories = page.memories
    .map((card) => ({ card, source: family.memories.find((m) => m.id === card.memoryId) }))
    .filter((m) => m.source);
  const from = (authorId: string) =>
    authorId === person.id ? 'you' : authorId === ORGANIZER_ID ? 'the organizer' : personById(family, authorId)?.name;

  return (
    <div className="santa-card">
      <style href="santa-card" precedence="default">{css}</style>
      <div className="giftee" aria-label="Your giftee">
        <p>You are Secret Santa for</p>
        <h3 className="name">{page.gifteeName}</h3>
        <p>Shh. Only you can see this page.</p>
      </div>
      <div className="santa-gifts">
        <div className="santa-gifts-heading">
          <h3>3 gift ideas</h3>
          <p className="hint">Picked from what {page.gifteeName} loves, within your ${person.answers?.budget} budget.</p>
        </div>
        <ul className="santa-gift-list" role="list">
          {page.gifts.map((g) => (
            <li className="gift" key={g.title}>
              <div>
                <h3>{g.title}</h3>
                <p>{g.why}</p>
              </div>
              <span className="price">${g.price}</span>
            </li>
          ))}
        </ul>
      </div>
      {memories.length > 0 && (
        <section className="santa-memories">
          <h3>Remember when</h3>
          {memories.map(({ card, source }) => (
            <div className="memory-card" key={card.memoryId}>
              <p className="quote">{card.text}</p>
              <p className="cite">From {from(source!.authorId)}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
