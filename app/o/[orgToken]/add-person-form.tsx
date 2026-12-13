'use client';

import { useActionState } from 'react';
import { addPersonAction, type FormState } from '@/app/actions';

export function AddPersonForm({ orgToken }: { orgToken: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addPersonAction.bind(null, orgToken), {});
  return (
    <form action={action} className="stack">
      <label htmlFor="new-name" className="label">
        Name, then what you know (optional)
      </label>
      <input id="new-name" name="name" type="text" required maxLength={440} autoComplete="off" placeholder="Leo: cousin, into anime, $20" />
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="ok" role="status">
          {state.ok}
        </p>
      )}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? 'Adding…' : 'Add someone'}
      </button>
    </form>
  );
}
