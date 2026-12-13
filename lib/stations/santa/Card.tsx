import { personById } from '../../family';
import { ORGANIZER_ID, type Page } from '../../types';
import type { CardProps } from '../types';

export function SantaCard({ output: page, family, person }: CardProps<Page>) {
  const memories = page.memories
    .map((card) => ({ card, source: family.memories.find((m) => m.id === card.memoryId) }))
    .filter((m) => m.source);
  const from = (authorId: string) =>
    authorId === person.id ? 'you' : authorId === ORGANIZER_ID ? 'the organizer' : personById(family, authorId)?.name;

  return (
    <>
      <div className="giftee" aria-label="Your giftee">
        <p>You are Secret Santa for</p>
        <div className="name">{page.gifteeName}</div>
        <p>Shh. Only you can see this page.</p>
      </div>
      <h3>3 gift ideas</h3>
      <p className="hint">Picked from what {page.gifteeName} loves, within your ${person.answers?.budget} budget.</p>
      {page.gifts.map((g) => (
        <div className="gift" key={g.title}>
          <div>
            <h3>{g.title}</h3>
            <p style={{ margin: 0 }}>{g.why}</p>
          </div>
          <span className="price">${g.price}</span>
        </div>
      ))}
      {memories.length > 0 && (
        <>
          <h3 style={{ marginTop: 16 }}>Remember when</h3>
          {memories.map(({ card, source }) => (
            <div className="memory-card" key={card.memoryId}>
              <p className="quote">{card.text}</p>
              <p className="cite">From {from(source!.authorId)}</p>
            </div>
          ))}
        </>
      )}
    </>
  );
}
