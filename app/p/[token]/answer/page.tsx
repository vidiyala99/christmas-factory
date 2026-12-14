import { notFound } from 'next/navigation';
import { getByPersonToken } from '@/lib/store';
import { memoryIdFor } from '@/lib/family';
import { EngagementTracker } from '../engagement-tracker';
import { AddToInviteForm } from './add-to-invite-form';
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
      <EngagementTracker token={token} section="answer" />
      <header className="hero editorial-hero">
        <p className="eyebrow">Make it yours</p>
        <h1>Hi {person.name}!</h1>
        <p className="lede">Add your own interests to shape your invite, then help your Secret Santa with three quick gift questions.</p>
      </header>
      <AddToInviteForm
        token={token}
        initial={{
          likes: person.selfReported?.likes ?? [],
          interests: person.selfReported?.interests ?? '',
          diet: person.selfReported?.diet ?? [],
          giftIdeas: person.selfReported?.giftIdeas ?? '',
        }}
      />
      <div>
        <p className="eyebrow">Secret Santa</p>
        <h2>Three quick questions for your gift</h2>
        <p className="hint">Your memory shows up on the pages of the people in it.</p>
      </div>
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
