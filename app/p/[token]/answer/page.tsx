import { notFound } from 'next/navigation';
import { getByPersonToken } from '@/lib/store';
import { memoryIdFor } from '@/lib/family';
import { AnswerForm } from './answer-form';

export const dynamic = 'force-dynamic';

export default async function AnswerPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await getByPersonToken(token);
  if (!found) notFound();
  const { family, person } = found;
  const memory = family.memories.find((m) => m.id === memoryIdFor(person.id));
  const others = family.people.filter((p) => p.id !== person.id).map((p) => ({ id: p.id, name: p.name }));

  return (
    <>
      <header className="hero editorial-hero">
        <p className="eyebrow">3 quick questions</p>
        <h1>Hi {person.name}!</h1>
        <p className="lede">Your answers help your Secret Santa. Your memory shows up on the pages of the people in it.</p>
      </header>
      <AnswerForm
        token={token}
        others={others}
        initial={{
          likes: person.answers?.likes ?? [],
          words: person.answers?.words ?? '',
          budget: person.answers?.budget,
          memory: memory?.text ?? '',
          withId: memory?.withId ?? '',
        }}
      />
    </>
  );
}
