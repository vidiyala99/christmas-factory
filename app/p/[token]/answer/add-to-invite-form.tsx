'use client';

import { useActionState, useState } from 'react';
import { addToInviteAction, type FormState } from '@/app/actions';
import { MAX_GIFT_IDEAS_CHARS, MAX_SELF_INTEREST_CHARS } from '@/lib/additions';
import { DIETS, LIKES, type Diet, type Like } from '@/lib/types';
import styles from './additions.module.css';

type Initial = { likes: Like[]; interests: string; diet: Diet[]; giftIdeas: string };

export function AddToInviteForm({ token, initial }: { token: string; initial: Initial }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addToInviteAction.bind(null, token), {});
  const [giftIdeas, setGiftIdeas] = useState(initial.giftIdeas);

  return (
    <section className={styles.additions} id="add-to-my-invite" aria-labelledby="additions-heading">
      <div className={styles.heading}>
        <p className="eyebrow">Picked by you</p>
        <h2 id="additions-heading">Add to my invite</h2>
        <p>
          Tell us what you&apos;re into and we&apos;ll move the best-fit parts of your invite to the front.
          Only your own picks and words shape that order.
        </p>
      </div>
      <form action={action} className="stack answer-form">
        <fieldset className="card stack">
          <legend className="label">What are you into?</legend>
          <div className="chips">
            {LIKES.map((like) => (
              <label className="chip" key={like}>
                <input type="checkbox" name="selfLikes" value={like} defaultChecked={initial.likes.includes(like)} />
                <span>{like}</span>
              </label>
            ))}
          </div>
          <label htmlFor="selfInterests" className="hint">A few words of your own (optional)</label>
          <input
            id="selfInterests"
            name="selfInterests"
            type="text"
            maxLength={MAX_SELF_INTEREST_CHARS}
            defaultValue={initial.interests}
            placeholder="baking, jazz, hiking"
            autoComplete="off"
          />
        </fieldset>

        <fieldset className="card stack">
          <legend className="label">Anything you don&apos;t eat? <span className={styles.optional}>Optional</span></legend>
          <div className="chips">
            {DIETS.map((diet) => (
              <label className="chip" key={diet}>
                <input type="checkbox" name="selfDiet" value={diet} defaultChecked={initial.diet.includes(diet)} />
                <span>{diet}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="card stack">
          <legend className="label">Gift ideas <span className={styles.optional}>Optional</span></legend>
          <label htmlFor="giftIdeas" className="hint">A specific thing or two you&apos;d love to receive</label>
          <textarea
            id="giftIdeas"
            name="giftIdeas"
            rows={3}
            maxLength={MAX_GIFT_IDEAS_CHARS}
            value={giftIdeas}
            onChange={(event) => setGiftIdeas(event.target.value)}
            placeholder="A new poetry collection or a wool scarf"
            aria-describedby="gift-ideas-count"
          />
          <p className="hint memory-count" id="gift-ideas-count">{giftIdeas.length}/{MAX_GIFT_IDEAS_CHARS}</p>
        </fieldset>

        <p className={`hint ${styles.visibility}`}>Your organizer can see these additions. Secret Santa pairs stay hidden.</p>
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <button className="btn primary" type="submit" disabled={pending}>
          {pending ? 'Personalizing your invite…' : 'Save and update my invite'}
        </button>
      </form>
    </section>
  );
}
