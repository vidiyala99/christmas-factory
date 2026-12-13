'use client';

import { useActionState } from 'react';
import { createFamilyAction, type FormState } from './actions';

export function CreateFamilyForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createFamilyAction, {});
  return (
    <form action={action} className="stack">
      <label htmlFor="names" className="label">
        Who&apos;s coming home?
      </label>
      <textarea
        id="names"
        name="names"
        rows={5}
        required
        placeholder={'Names, separated by commas or new lines\n(3 to 20 people)'}
      />
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? 'Drawing names…' : 'Draw Secret Santa'}
      </button>
    </form>
  );
}
