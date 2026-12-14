'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ParcelPaper } from '@/app/parcel-paper';
import { questFonts } from './themes/quest/fonts';
import { matchFontClassName } from './themes/match/fonts';
import './themes/recipe.css';
import './themes/match.css';
import './themes/quest.css';
import './themes/parcel.css';
import type { InviteTheme } from './theme';
import { EngagementTracker } from './engagement-tracker';

const TEAR_DURATION = 1000;
const STREAM_TIMEOUT = 2000;

const THEME_COPY: Record<InviteTheme, { eyebrow: string; note: string; tagFrom: string }> = {
  recipe: {
    eyebrow: 'From the family kitchen',
    note: 'Written up like a recipe card, just for you.',
    tagFrom: 'the family kitchen',
  },
  match: {
    eyebrow: 'Christmas match day',
    note: 'Ticketed and ready. Kick-off is below.',
    tagFrom: 'the home crowd',
  },
  adventure: {
    eyebrow: 'A holiday quest',
    note: 'Your storybook invite unfolds below.',
    tagFrom: 'your party of elves',
  },
  parcel: {
    eyebrow: 'Made just for you',
    note: 'Your invite starts with something picked just for you.',
    tagFrom: 'all of us',
  },
};

export function UnwrapInvite({
  name,
  token,
  theme,
  streamUrl,
  stationIds,
  initialOpen,
  children,
  aside,
  tail,
}: {
  name: string;
  token: string;
  theme: InviteTheme;
  streamUrl: string;
  stationIds: string[];
  initialOpen: boolean;
  children: ReactNode[];
  aside?: ReactNode;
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

  const copy = THEME_COPY[theme];

  return (
    <div className={`invite ${questFonts} ${matchFontClassName}`} data-theme={theme}>
      {stage === 'open' && <EngagementTracker token={token} section="invite" />}
      <header className="parcel-stage invite-stage" data-parcel-stage={stage}>
        <p className="eyebrow">Christmas Factory · Parcel for one</p>
        {stage !== 'open' && <h1 className="sr-only">A Christmas parcel for {name}</h1>}
        <div className="parcel invite-parcel">
          <div className="parcel-inside" aria-hidden={stage !== 'open'}>
            <ThemeMotif theme={theme} />
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1 ref={greeting} tabIndex={-1}>Merry Christmas, <em>{name}</em></h1>
            <p>{copy.note}</p>
          </div>
          {stage !== 'open' && (
            <>
              <ParcelPaper recipient={name} tagFrom={copy.tagFrom} />
              {theme === 'adventure' && <div className="parcel-burst" />}
            </>
          )}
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
          <div className="invite-grid">
            <div className="invite-main">
              {children.slice(0, revealed).map((child, index) => (
                <div className={initialOpen ? 'station-slot' : 'station-slot station-reveal'} key={stationIds[index]}>
                  {child}
                </div>
              ))}
            </div>
            <aside className="invite-aside">
              {aside}
              {revealed === stationIds.length && tail}
            </aside>
          </div>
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

function ThemeMotif({ theme }: { theme: InviteTheme }) {
  if (theme === 'recipe') {
    return (
      <svg className="theme-motif" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="M24 2v14M19 6h10" />
        <path d="M24 16c-7 0-11 7-11 13 0 8 5 15 11 15s11-7 11-15c0-6-4-13-11-13Z" />
        <path d="M24 16v28M19 18c-2 3-3 7-3 11M29 18c2 3 3 7 3 11" />
      </svg>
    );
  }
  if (theme === 'match') {
    return (
      <svg className="theme-motif" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <rect x="4" y="12" width="40" height="24" rx="4" />
        <path d="M32 12v24" strokeDasharray="3 4" />
        <path d="M10 20h14M10 27h10" strokeLinecap="round" />
      </svg>
    );
  }
  if (theme === 'adventure') {
    return (
      <svg className="theme-motif" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
        <path d="M24 4l3.5 12L40 20l-12.5 4L24 36l-3.5-12L8 20l12.5-4L24 4Z" />
        <path d="M38 32l1.6 5L45 38.6l-5.4 1.6L38 45l-1.6-4.8L31 38.6l5.4-1.6L38 32Z" />
        <path d="M10 34l1.2 3.8L15 39l-3.8 1.2L10 44l-1.2-3.8L5 39l3.8-1.2L10 34Z" />
      </svg>
    );
  }
  return (
    <svg className="theme-motif" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <rect x="8" y="18" width="32" height="26" rx="2" />
      <path d="M24 18v26M8 26h32" />
      <path d="M24 18c-6 0-9-3-9-7 0-3 2-5 5-5 4 0 4 6 4 12Zm0 0c6 0 9-3 9-7 0-3-2-5-5-5-4 0-4 6-4 12Z" />
    </svg>
  );
}
