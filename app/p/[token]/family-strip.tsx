import type { Family } from '../../../lib/types';

/**
 * The shared family element on every invite, identical across themes: the family table,
 * who is coming. Names and RSVP only — never who gives to whom.
 */
export function FamilyStrip({ family, currentId }: { family: Family; currentId: string }) {
  const inCount = family.people.filter((p) => p.rsvp === 'yes').length;
  return (
    <section className="family-strip" aria-label="Who is coming">
      <p className="eyebrow">The family table</p>
      <h2>Who&rsquo;s coming</h2>
      <p className="count">
        {inCount} of {family.people.length} are in
      </p>
      <ul role="list">
        {family.people.map((p) => (
          <li key={p.id}>
            <span>
              {p.name}
              {p.id === currentId ? ' (you)' : ''}
            </span>
            <span className={p.rsvp === 'yes' ? 'in' : 'waiting'}>{p.rsvp === 'yes' ? "I'm in" : 'invited'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
