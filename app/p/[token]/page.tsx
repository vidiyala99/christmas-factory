import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getByPersonToken } from '@/lib/store';
import { personById } from '@/lib/family';

export const dynamic = 'force-dynamic';

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ thanks?: string }>;
}) {
  const { token } = await params;
  const { thanks } = await searchParams;
  const found = await getByPersonToken(token);
  if (!found) notFound();
  const { family, person } = found;
  const page = person.page;

  if (!family.approved || person.status !== 'ready' || !page) {
    return (
      <>
        <header className="hero">
          <p className="eyebrow">Family Santa Factory</p>
          <h1>Hi {person.name}!</h1>
        </header>
        {thanks && (
          <p className="notice" role="status">
            Thanks, your answers are in.
          </p>
        )}
        <section className="card festive stack">
          {person.answers ? (
            <p>
              Your page is being wrapped. It shows up here once the organizer approves everyone&apos;s pages, so check
              back soon.
            </p>
          ) : (
            <p>Answer 3 quick questions so your Secret Santa knows what to get you. It takes under 30 seconds.</p>
          )}
          <Link className="btn primary" href={`/p/${token}/answer`} style={{ textAlign: 'center', textDecoration: 'none' }}>
            {person.answers ? 'Change my answers' : 'Answer 3 questions'}
          </Link>
        </section>
      </>
    );
  }

  const memories = page.memories
    .map((card) => ({ card, source: family.memories.find((m) => m.id === card.memoryId) }))
    .filter((m) => m.source);

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Family Santa Factory</p>
        <h1>{page.greeting}</h1>
      </header>

      <section className="giftee" aria-label="Your giftee">
        <p>You are Secret Santa for</p>
        <div className="name">{page.gifteeName}</div>
        <p>Shh. Only you can see this page.</p>
      </section>

      <section className="card festive">
        <h2>3 gift ideas</h2>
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
      </section>

      <section>
        <h2>Remember when</h2>
        {memories.length === 0 ? (
          <p className="hint">No memories with you yet. Maybe this Christmas makes one.</p>
        ) : (
          memories.map(({ card, source }) => (
            <article className="card memory" key={card.memoryId}>
              <p className="quote">{card.text}</p>
              <p className="cite">
                From {source!.authorId === person.id ? 'you' : personById(family, source!.authorId)?.name}
              </p>
            </article>
          ))
        )}
      </section>

      <p className="footer">
        <Link href={`/p/${token}/answer`}>Change my answers</Link>
      </p>
    </>
  );
}
