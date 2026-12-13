'use client';

import { useActionState, useState } from 'react';
import { submitAnswersAction, type FormState } from '@/app/actions';
import { BUDGETS, LIKES, MAX_MEMORY_CHARS, type Budget, type Like } from '@/lib/types';

type Props = {
  token: string;
  others: { id: string; name: string }[];
  initial: { likes: Like[]; words: string; budget?: Budget; memory: string; withId: string };
};

export function AnswerForm({ token, others, initial }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitAnswersAction.bind(null, token), {});
  const [memory, setMemory] = useState(initial.memory);

  return (
    <form action={action} className="stack answer-form">
      <fieldset className="card stack">
        <legend className="label">1. What would you love?</legend>
        <div className="chips">
          {LIKES.map((like) => (
            <label className="chip" key={like}>
              <input type="checkbox" name="likes" value={like} defaultChecked={initial.likes.includes(like)} />
              <span>{like}</span>
            </label>
          ))}
        </div>
        <label htmlFor="words" className="hint">
          Optional: 3 words (e.g. &quot;spicy, mystery, wool&quot;)
        </label>
        <input id="words" name="words" type="text" maxLength={40} defaultValue={initial.words} autoComplete="off" />
      </fieldset>

      <fieldset className="card stack">
        <legend className="label">2. Your budget per gift</legend>
        <div className="budgets">
          {BUDGETS.map((b) => (
            <label className="chip" key={b}>
              <input type="radio" name="budget" value={b} required defaultChecked={initial.budget === b} />
              <span>${b}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="card stack">
        <legend className="label">3. One memory with anyone in the family</legend>
        <textarea
          name="memory"
          aria-label="Your family memory"
          aria-describedby="memory-count"
          rows={4}
          maxLength={MAX_MEMORY_CHARS}
          value={memory}
          onChange={(e) => setMemory(e.target.value)}
          placeholder="The time we…"
        />
        <p className="hint memory-count" id="memory-count">
          {memory.length}/{MAX_MEMORY_CHARS}
        </p>
        <label htmlFor="withId" className="hint">
          Who is it with?
        </label>
        <select id="withId" name="withId" defaultValue={initial.withId} required={memory.trim().length > 0}>
          <option value="">Pick a name</option>
          {others.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </fieldset>

      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn primary" type="submit" disabled={pending}>
        {pending ? 'Wrapping your page…' : 'Send my answers'}
      </button>
    </form>
  );
}
