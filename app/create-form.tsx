'use client';

import { useActionState, useEffect } from 'react';
import { createFamilyAction, type FormState } from './actions';

const SAMPLE = 'Mum: loves baking, vegetarian, makes the best apple pie, $50';
const EXAMPLE = `${SAMPLE}
Leo: cousin, into anime and drawing, $20
Uncle Ray: football and hiking, remember when he got lost on the ski trip, $100`;

export function CreateFamilyForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createFamilyAction, {});
  useEffect(() => {
    // Hero and section CTAs target #guest-list; land keyboard and screen-reader
    // users in the one form field rather than at the top of the section.
    const focusField = () => {
      if (window.location.hash === '#guest-list' || window.location.hash === '#names') {
        document.getElementById('names')?.focus({ preventScroll: true });
      }
    };
    focusField();
    window.addEventListener('hashchange', focusField);
    return () => window.removeEventListener('hashchange', focusField);
  }, []);
  return (
    <form action={action} className="stack cf-form" aria-busy={pending}>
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
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
          <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </form>
  );
}
