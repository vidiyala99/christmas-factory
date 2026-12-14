import { ImageResponse } from 'next/og';
import { getByPersonToken } from '@/lib/store';
import { currentLead } from '@/lib/personalization';

export const dynamic = 'force-dynamic';
export const alt = 'A wrapped Christmas Factory invitation';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Keep shareable hints independent of private station output and profile notes.
const hints = new Map([
  ['santa', 'A little holiday magic awaits'],
  ['shopping', 'A festive shopping list awaits'],
  ['baking', 'Get the mixing bowl ready'],
  ['tree', 'Explore your family roots'],
  ['plans', 'Make some holiday plans'],
]);

export default async function OpenGraphImage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await getByPersonToken(token);
  if (!found) return new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } });

  const { family, person } = found;
  const lead = currentLead(family, person);
  const ready = family.approved && person.status === 'ready' && lead && person.stations?.[lead]?.status === 'ready';
  const name = ready ? person.name : undefined;
  const hint = ready ? hints.get(lead) ?? 'A surprise is waiting' : 'An invitation is being wrapped';

  return new ImageResponse(
    (
      <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%', background: '#a3172b' }}>
        <div style={{ display: 'flex', position: 'absolute', inset: 0 }}>
          <svg width="1200" height="630" viewBox="0 0 1200 630">
            <path d="M0 0H1200V630H0Z" fill="#a3172b" />
            {Array.from({ length: 22 }, (_, i) => {
              const x = i * 88 - 640;
              return <path key={i} d={`M${x} 630l630-630h37l-630 630Z`} fill={i % 2 ? '#b8233a' : '#8f1227'} />;
            })}
            {Array.from({ length: 60 }, (_, i) => {
              const x = 36 + (i % 12) * 102;
              const y = 43 + Math.floor(i / 12) * 132;
              return <path key={i} d={`M${x} ${y - 10}l8 10-8 10-8-10Z`} fill="#f4cf83" opacity=".62" />;
            })}
            <path d="M0 245h1200v103H0ZM117 0h106v630H117Z" fill="#761124" />
            <path d="M0 235h1200v99H0ZM113 0h101v630H113Z" fill="#d6a73e" />
            <path d="M0 246h1200v5H0ZM0 318h1200v5H0ZM126 0h5v630h-5ZM197 0h5v630h-5Z" fill="#fae3a3" />
            <path d="M159 283c-42 34-55 90-73 141l40-22 25 33c8-63 22-100 34-136l-26-16Zm20 2c54 30 70 76 99 126l-47-15-22 36c-8-53-27-98-52-134l22-13Z" fill="#1d4a37" stroke="#10291f" strokeWidth="4" />
            <path d="M160 287C75 322 39 271 61 228c22-43 77 1 106 53m3 6c82 31 123-14 101-59-22-44-78 2-105 53" fill="none" stroke="#10291f" strokeWidth="33" strokeLinecap="round" />
            <path d="M160 282C75 317 39 266 61 223c22-43 77 1 106 53m3 6c82 31 123-14 101-59-22-44-78 2-105 53" fill="none" stroke="#1d4a37" strokeWidth="28" strokeLinecap="round" />
            <path d="M147 279C86 298 60 267 66 242m112 38c68 22 92-18 87-39" fill="none" stroke="#548066" strokeWidth="4" />
            <rect x="143" y="260" width="49" height="47" rx="11" fill="#284f3b" stroke="#10291f" strokeWidth="3" />
            <path d="M292 321l93-235h756v488H385Z" fill="#661120" />
            <path d="M285 311l93-235h755v482H378Z" fill="#fbf5ea" />
            <path d="M307 311l83-213h721v438H390Z" fill="none" stroke="#c79a46" strokeWidth="3" />
            <circle cx="356" cy="311" r="14" fill="#8f1227" />
            <path d="M180 288q96 52 175 23" fill="none" stroke="#10291f" strokeWidth="9" strokeLinecap="round" />
            <path d="M180 284q96 52 175 23" fill="none" stroke="#f5d387" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            left: 407,
            top: 104,
            width: 665,
            height: 432,
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            color: '#a3172b',
          }}
        >
          <div style={{ color: '#1d4a37', fontSize: 27, fontWeight: 700, letterSpacing: 5 }}>
            CHRISTMAS FACTORY
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              margin: '14px 0 25px',
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.04,
            }}
          >
            {name && (
              <div style={{ fontSize: name.length > 22 ? 43 : name.length > 12 ? 62 : 100, wordBreak: 'break-word' }}>
                {`${name},`}
              </div>
            )}
            <div style={{ color: '#1d4a37' }}>{name ? "you're coming home" : 'Something merry is coming'}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '8px 14px', border: '3px solid #a3172b', fontSize: 27 }}>
            <svg width="25" height="25" viewBox="0 0 24 24">
              <path d="M12 0c0 8 4 12 12 12-8 0-12 4-12 12 0-8-4-12-12-12 8 0 12-4 12-12Z" fill="#a3172b" />
            </svg>
            <div>{hint}</div>
          </div>
        </div>
      </div>
    ),
    { ...size, headers: { 'Cache-Control': 'private, no-store' } },
  );
}
