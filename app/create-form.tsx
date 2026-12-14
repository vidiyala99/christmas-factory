'use client';

import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { createFamilyAction, type FormState } from './actions';
import {
  BUDGET_OPTIONS,
  DIET_OPTIONS,
  INTEREST_OPTIONS,
  REPEATABLE_ROLES,
  ROLES,
  composeOneLiners,
  makePerson,
  nextRoleName,
  parseFreeReply,
  roleCount,
  seedFamily,
  selectionSummary,
  type DraftPerson,
} from './compose-payload';

type Msg = {
  id: string;
  from: 'assistant' | 'user';
  text: string;
  kind?: 'roles' | 'person' | 'build';
  personId?: string;
};

let msgSeq = 1;
const nextMsgId = () => `m${msgSeq++}`;

const PERSON_QUESTION = (name: string) => `${name} — what do they love, any diet, and what budget?`;

export function CreateFamilyForm() {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(createFamilyAction, {});
  const [people, setPeople] = useState<DraftPerson[]>([]);
  const [stage, setStage] = useState<'roles' | 'person' | 'ready'>('roles');
  const [personIdx, setPersonIdx] = useState(0);
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: nextMsgId(),
      from: 'assistant',
      text: 'Who’s coming home this Christmas? Tap roles to select them — tap again to take one off, and use − + for repeats.',
      kind: 'roles',
    },
  ]);
  const [reply, setReply] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  const lastError = useRef<string | undefined>(undefined);

  const say = (msg: Omit<Msg, 'id'>) => setMessages((m) => [...m, { ...msg, id: nextMsgId() }]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (state.error && state.error !== lastError.current) {
      lastError.current = state.error;
      say({ from: 'assistant', text: `Hmm — ${state.error}` });
    }
  }, [state.error]);

  useEffect(() => {
    // Hero and section CTAs target #guest-list; land keyboard and screen-reader
    // users on the first reply chip rather than at the top of the section.
    const focusField = () => {
      if (window.location.hash === '#guest-list') {
        document.getElementById('cf-first-chip')?.focus({ preventScroll: true });
      }
    };
    focusField();
    window.addEventListener('hashchange', focusField);
    return () => window.removeEventListener('hashchange', focusField);
  }, []);

  const submit = (list: DraftPerson[]) => {
    if (pending) return;
    const fd = new FormData();
    fd.set('names', composeOneLiners(list));
    startTransition(() => dispatch(fd));
  };

  const addRolePerson = (role: string) =>
    makePerson(nextRoleName(role, people.map((p) => p.name)), { role });

  const toggleRole = (role: string) => {
    if (pending) return;
    if (roleCount(role, people) > 0) {
      setPeople(people.filter((p) => p.role !== role));
      return;
    }
    if (people.length >= 20) return;
    setPeople([...people, addRolePerson(role)]);
  };

  const changeRoleCount = (role: string, delta: 1 | -1) => {
    if (pending) return;
    if (delta > 0) {
      if (people.length >= 20) return;
      setPeople([...people, addRolePerson(role)]);
      return;
    }
    const lastIdx = people.reduce((acc, p, i) => (p.role === role ? i : acc), -1);
    if (lastIdx === -1) return;
    setPeople(people.filter((_, i) => i !== lastIdx));
  };

  const finishRoles = () => {
    if (pending) return;
    const picked = selectionSummary(people);
    say({ from: 'user', text: picked ? `That’s everyone — ${picked}` : 'That’s everyone' });
    if (people.length < 3) {
      say({
        from: 'assistant',
        text:
          people.length === 0
            ? 'I need at least 3 people for the Secret Santa draw — tap a few roles to start.'
            : `That’s ${people.length} so far. I need at least 3 for the draw — add ${3 - people.length} more.`,
      });
      return;
    }
    setStage('person');
    setPersonIdx(0);
    say({
      from: 'assistant',
      text: `Lovely — ${people.length} people. A few quick taps each. ${PERSON_QUESTION(people[0].name)}`,
      kind: 'person',
      personId: people[0].id,
    });
  };

  const updatePerson = (id: string, fn: (p: DraftPerson) => DraftPerson) => {
    setPeople((list) => list.map((p) => (p.id === id ? fn(p) : p)));
  };

  const advancePerson = (skipped: boolean) => {
    const person = people[personIdx];
    if (!person) return;
    say({ from: 'user', text: skipped ? `Skip ${person.name}` : `${person.name} is sorted` });
    const next = personIdx + 1;
    if (next < people.length) {
      setPersonIdx(next);
      say({ from: 'assistant', text: PERSON_QUESTION(people[next].name), kind: 'person', personId: people[next].id });
    } else {
      setStage('ready');
      say({
        from: 'assistant',
        text: `That’s everyone sorted — ${people.length} invites, ready whenever you are.`,
        kind: 'build',
      });
    }
  };

  const removePerson = (id: string) => {
    const idx = people.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const next = people.filter((p) => p.id !== id);
    setPeople(next);
    if (stage !== 'person') return;
    if (idx < personIdx) {
      setPersonIdx(personIdx - 1);
      return;
    }
    if (idx > personIdx) return;
    setMessages((m) => m.filter((msg) => !(msg.kind === 'person' && msg.personId === id)));
    if (personIdx < next.length) {
      const p = next[personIdx];
      say({ from: 'assistant', text: PERSON_QUESTION(p.name), kind: 'person', personId: p.id });
    } else {
      setStage('ready');
      say({ from: 'assistant', text: 'That’s everyone sorted — build whenever you are.', kind: 'build' });
    }
  };

  const sendReply = () => {
    const text = reply.trim();
    const parsed = parseFreeReply(text);
    if (!parsed) return;
    setReply('');
    say({ from: 'user', text });
    if (stage === 'person') {
      const person = people[personIdx];
      if (!person) return;
      updatePerson(person.id, (p) => ({
        ...p,
        interests: parsed.interests.length ? [...new Set(parsed.interests)] : p.interests,
        diet: parsed.diet ?? p.diet,
        budget: parsed.budget ?? p.budget,
      }));
      say({ from: 'assistant', text: `Noted for ${person.name}.` });
      return;
    }
    if (!parsed.name) {
      say({ from: 'assistant', text: 'Whose is that? Start with a name — something like “Leo loves anime”.' });
      return;
    }
    if (people.length >= 20) {
      say({ from: 'assistant', text: 'That’s 20 people — the most I can take.' });
      return;
    }
    const name = nextRoleName(parsed.name, people.map((p) => p.name));
    const person = makePerson(name, {
      interests: parsed.interests.length ? parsed.interests : undefined,
      diet: parsed.diet,
      budget: parsed.budget ?? undefined,
    });
    setPeople([...people, person]);
    say({ from: 'assistant', text: `Added ${name}. ${people.length + 1 >= 3 ? 'Tap “That’s everyone” when the list is complete.' : ''}`.trim() });
  };

  const lastNames = useRef<Record<string, string>>({});
  const renamePerson = (id: string, name: string) => {
    if (name.trim()) lastNames.current[id] = name;
    updatePerson(id, (p) => ({ ...p, name }));
  };
  const keepName = (id: string) =>
    updatePerson(id, (p) => (p.name.trim() ? p : { ...p, name: lastNames.current[id] ?? p.name }));

  const toggleInterest = (id: string, interest: string) =>
    updatePerson(id, (p) => ({
      ...p,
      interests: p.interests.includes(interest)
        ? p.interests.filter((i) => i !== interest)
        : [...p.interests, interest],
    }));

  const current = stage === 'person' ? people[personIdx] : undefined;
  const readyCount = people.filter((p) => p.name.trim()).length;

  const summaryBody = (
    <>
      {people.length === 0 ? (
        <p className="cf-summary-empty">Nobody yet — tap the roles in the chat.</p>
      ) : (
        <ul className="cf-summary-list" role="list">
          {people.map((p) => (
            <li key={p.id}>
              <input
                className="cf-summary-name"
                value={p.name}
                aria-label={`Name for ${p.name || 'this person'}`}
                onChange={(e) => renamePerson(p.id, e.target.value)}
                onBlur={() => keepName(p.id)}
                maxLength={40}
              />
              <span className="cf-summary-meta">
                {[...p.interests, p.diet ?? 'no diet', `$${p.budget}`].join(' · ')}
              </span>
              <button type="button" className="cf-summary-remove" aria-label={`Remove ${p.name}`} onClick={() => removePerson(p.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="cf-summary-count" role="status">
        {readyCount < 3 ? `${readyCount} of 3 people needed` : `${readyCount} people — good to go`}
      </p>
      <button
        type="button"
        className="btn primary cf-build"
        disabled={pending || readyCount < 3}
        onClick={() => submit(people)}
      >
        {pending ? 'Building invites…' : 'Build everyone’s invite'}
      </button>
    </>
  );

  return (
    <div className="cf-entry">
      <div className="cf-chat">
        <div className="cf-chat-log" role="log" aria-live="polite" ref={logRef}>
          {messages.map((m) => (
            <div key={m.id} className={`cf-msg cf-msg-${m.from}`}>
              <p>{m.text}</p>
              {m.kind === 'roles' && stage === 'roles' && (
                <div className="cf-chip-row" role="group" aria-label="Family roles">
                  {ROLES.map((role, i) => {
                    const count = roleCount(role, people);
                    const selected = count > 0;
                    return (
                      <span className="cf-role" key={role}>
                        <button
                          type="button"
                          id={i === 0 ? 'cf-first-chip' : undefined}
                          className="cf-chip cf-role-toggle"
                          aria-pressed={selected}
                          disabled={pending || (!selected && people.length >= 20)}
                          onClick={() => toggleRole(role)}
                        >
                          {role}
                          {selected && (
                            <span className="sr-only">
                              {` (${count} on the list — activate to remove)`}
                            </span>
                          )}
                        </button>
                        {selected && REPEATABLE_ROLES.has(role) && (
                          <span className="cf-role-count" role="group" aria-label={`How many: ${role}`}>
                            <button
                              type="button"
                              aria-label={`One fewer ${role}`}
                              disabled={pending}
                              onClick={() => changeRoleCount(role, -1)}
                            >
                              −
                            </button>
                            <span className="cf-role-n" aria-hidden="true">×{count}</span>
                            <button
                              type="button"
                              aria-label={`One more ${role}`}
                              disabled={pending || people.length >= 20}
                              onClick={() => changeRoleCount(role, 1)}
                            >
                              +
                            </button>
                          </span>
                        )}
                      </span>
                    );
                  })}
                  <button type="button" className="cf-chip cf-chip-action" disabled={pending} onClick={finishRoles}>
                    That’s everyone
                  </button>
                </div>
              )}
              {m.kind === 'person' && stage === 'person' && current && m.personId === current.id && (
                <div className="cf-person-chips">
                  <div className="cf-chip-group">
                    <span>Loves</span>
                    <div className="cf-chip-row" role="group" aria-label={`What ${current.name} loves`}>
                      {INTEREST_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className="cf-chip"
                          aria-pressed={current.interests.includes(opt)}
                          onClick={() => toggleInterest(current.id, opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="cf-chip-group">
                    <span>Diet</span>
                    <div className="cf-chip-row" role="group" aria-label={`Diet for ${current.name}`}>
                      <button
                        type="button"
                        className="cf-chip"
                        aria-pressed={current.diet === null}
                        onClick={() => updatePerson(current.id, (p) => ({ ...p, diet: null }))}
                      >
                        No diet
                      </button>
                      {DIET_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className="cf-chip"
                          aria-pressed={current.diet === opt}
                          onClick={() => updatePerson(current.id, (p) => ({ ...p, diet: opt }))}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="cf-chip-group">
                    <span>Budget</span>
                    <div className="cf-chip-row" role="group" aria-label={`Gift budget for ${current.name}`}>
                      {BUDGET_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className="cf-chip"
                          aria-pressed={current.budget === opt}
                          onClick={() => updatePerson(current.id, (p) => ({ ...p, budget: opt }))}
                        >
                          ${opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="cf-chip-row cf-chip-actions">
                    <button type="button" className="cf-chip" onClick={() => advancePerson(true)}>
                      Skip
                    </button>
                    <button type="button" className="cf-chip cf-chip-action" onClick={() => advancePerson(false)}>
                      {current.name} is sorted
                    </button>
                  </div>
                </div>
              )}
              {m.kind === 'build' && stage === 'ready' && (
                <div className="cf-chip-row">
                  <button
                    type="button"
                    className="cf-chip cf-chip-action"
                    disabled={pending || readyCount < 3}
                    onClick={() => submit(people)}
                  >
                    {pending ? 'Building invites…' : 'Build everyone’s invite'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="cf-chat-input">
          <label className="sr-only" htmlFor="cf-reply">Say it in your own words</label>
          <input
            id="cf-reply"
            value={reply}
            placeholder='Try “Leo loves anime”'
            autoComplete="off"
            disabled={pending}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                sendReply();
              }
            }}
          />
          <button type="button" className="cf-send" disabled={pending || !reply.trim()} onClick={sendReply} aria-label="Send reply">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
              <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <span className="sr-only" role="status">{pending ? 'Building invites…' : ''}</span>
      </div>
      <aside className="cf-summary" aria-label="Your family so far">
        <h3>Your family</h3>
        {summaryBody}
      </aside>
      <details className="cf-summary cf-summary-mobile">
        <summary>Your family ({readyCount})</summary>
        {summaryBody}
      </details>
      <button
        type="button"
        className="cf-seed"
        disabled={pending}
        onClick={() => submit(seedFamily())}
      >
        {pending ? 'Building invites…' : 'In a hurry? Use our family — 8 seats, one tap'}
      </button>
    </div>
  );
}
