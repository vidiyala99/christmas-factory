'use client';

import { useActionState } from 'react';
import { createFamilyAction, type FormState } from './actions';

const SAMPLE = 'Mum: loves baking, vegetarian, makes the best apple pie, $50';
const EXAMPLE = `${SAMPLE}
Leo: cousin, into anime and drawing, $20
Uncle Ray: football and hiking, remember when he got lost on the ski trip, $100`;

export function CreateFamilyForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createFamilyAction, {});
  return (
    <form action={action} className="stack">
      <label htmlFor="names" className="label">Family one-liners</label>
      <p className="hint" id="guest-list-hint">
        One line per person: name, a colon, then whatever you know (interests, diet, budget, a memory). 3 to 20 people.
      </p>
      <p className="sample-line" id="guest-list-example"><strong>For example:</strong> {SAMPLE}</p>
      <textarea id="names" name="names" rows={7} required placeholder={EXAMPLE} aria-describedby="guest-list-hint guest-list-example" />
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? 'Building invites…' : 'Build everyone’s invite'}
      </button>
    </form>
  );
}
