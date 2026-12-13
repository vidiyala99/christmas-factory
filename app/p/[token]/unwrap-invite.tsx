'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ParcelPaper } from '@/app/parcel-paper';

const TEAR_DURATION = 1000;
const STREAM_TIMEOUT = 2000;

export function UnwrapInvite({
  name,
  streamUrl,
  stationIds,
  initialOpen,
  children,
  tail,
}: {
  name: string;
  streamUrl: string;
  stationIds: string[];
  initialOpen: boolean;
  children: ReactNode[];
  tail: ReactNode;
}) {
  const [stage, setStage] = useState<'wrapped' | 'opening' | 'open'>(initialOpen ? 'open' : 'wrapped');
  const [revealed, setRevealed] = useState(initialOpen ? stationIds.length : 0);
  const [unavailable, setUnavailable] = useState(false);
  const greeting = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stream = useRef<AbortController | undefined>(undefined);
  const shouldFocus = useRef(false);

  useEffect(() => () => {
    clearTimeout(timer.current);
    stream.current?.abort();
  }, []);

  useEffect(() => {
    if (stage === 'open' && shouldFocus.current) {
      greeting.current?.focus({ preventScroll: true });
      shouldFocus.current = false;
    }
  }, [stage]);

  function unwrap(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage !== 'wrapped') return;
    shouldFocus.current = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(stationIds.length);
      setStage('open');
      return;
    }

    setStage('opening');
    timer.current = setTimeout(() => {
      setStage('open');
      if (window.navigator.onLine) {
        const controller = new AbortController();
        stream.current = controller;
        void revealFromStream(streamUrl, stationIds, controller.signal, setRevealed).then((result) => {
          if (controller.signal.aborted) return;
          if (result === 'unavailable') setUnavailable(true);
          else setRevealed(stationIds.length);
        });
      } else {
        setRevealed(stationIds.length);
      }
    }, TEAR_DURATION);
  }

  return (
    <div className="invite">
      <header className="parcel-stage invite-stage" data-parcel-stage={stage}>
        <p className="eyebrow">Christmas Factory · Parcel for one</p>
        {stage !== 'open' && <h1 className="sr-only">A Christmas parcel for {name}</h1>}
        <div className="parcel invite-parcel">
          <div className="parcel-inside" aria-hidden={stage !== 'open'}>
            <p className="eyebrow">Made just for you</p>
            <h1 ref={greeting} tabIndex={-1}>Merry Christmas, <em>{name}</em></h1>
            <p>Your invite starts with something picked just for you.</p>
          </div>
          {stage !== 'open' && <ParcelPaper recipient={name} />}
        </div>
        {stage !== 'open' ? (
          <form method="get" onSubmit={unwrap} className="unwrap-form">
            <input type="hidden" name="open" value="1" />
            <button className="btn parcel-cta" type="submit" aria-controls="invite-contents" disabled={stage === 'opening'}>
              {stage === 'wrapped' ? 'Unwrap' : 'Unwrapping…'}
            </button>
          </form>
        ) : (
          <a className="parcel-next" href="#invite-contents">See what&apos;s inside <span aria-hidden="true">↓</span></a>
        )}
      </header>
      <div className="content-wrap invite-contents" id="invite-contents" hidden={stage !== 'open'}>
        {stage === 'open' && revealed === 0 && (
          <p className="unwrap-status" role="status">
            {unavailable ? 'This invite is no longer available. Ask your organizer to check the link.' : 'Opening the first part of your parcel…'}
          </p>
        )}
        {stage === 'open' && (
          <>
            {children.slice(0, revealed).map((child, index) => (
              <div className={initialOpen ? 'station-slot' : 'station-slot station-reveal'} key={stationIds[index]}>
                {child}
              </div>
            ))}
            {revealed === stationIds.length && tail}
          </>
        )}
      </div>
    </div>
  );
}

async function revealFromStream(
  url: string,
  expected: string[],
  signal: AbortSignal,
  reveal: (count: number) => void,
) {
  try {
    const { parseJsonEventStream, uiMessageChunkSchema } = await import('ai');
    const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(STREAM_TIMEOUT)]) });
    if (response.status === 404) return 'unavailable';
    if (!response.ok || !response.body) return;

    let count = 0;
    const reader = parseJsonEventStream({ stream: response.body, schema: uiMessageChunkSchema }).getReader();
    try {
      while (count < expected.length) {
        const { done, value } = await reader.read();
        if (done || !value.success || value.value.type !== 'data-station' || value.value.data !== expected[count]) break;
        reveal(++count);
      }
    } finally {
      await reader.cancel();
    }
  } catch {
    // Stored, checked Cards are still usable if the optional stream is unavailable.
  }
}
