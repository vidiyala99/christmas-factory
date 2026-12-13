import { ImageResponse } from 'next/og';
import { getByPersonToken } from '@/lib/store';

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
  const lead = person.lead;
  const ready = family.approved && person.status === 'ready' && lead && person.stations?.[lead]?.status === 'ready';
  const name = ready ? person.name : undefined;
  const hint = ready ? hints.get(lead) ?? 'A surprise is waiting' : 'An invitation is being wrapped';

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          padding: 30,
          background: '#5e1212',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            padding: '35px 65px',
            border: '3px solid #c8962e',
            borderRadius: 30,
            background: '#fdf8ef',
            color: '#5e1212',
            textAlign: 'center',
          }}
        >
          <svg width="95" height="95" viewBox="0 0 96 96">
            <rect x="13" y="42" width="70" height="48" rx="6" fill="#8c1d1d" />
            <rect x="7" y="28" width="82" height="21" rx="5" fill="#8c1d1d" />
            <path d="M48 29C22 29 18 19 23 12c6-9 19 0 25 17Zm0 0c26 0 30-10 25-17-6-9-19 0-25 17Z" fill="none" stroke="#c8962e" strokeWidth="6" />
            <path d="M48 29v61M13 47h70" stroke="#c8962e" strokeWidth="6" />
          </svg>
          <div style={{ marginTop: 22, color: '#1f5f3f', fontSize: 24, fontWeight: 700, letterSpacing: 5 }}>
            CHRISTMAS FACTORY
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              margin: '19px 0 25px',
              fontSize: 70,
              fontWeight: 700,
              lineHeight: 1.12,
            }}
          >
            {name && <div style={{ maxWidth: '100%', fontSize: name.length > 22 ? 48 : 70, wordBreak: 'break-word' }}>{`${name},`}</div>}
            <div>{name ? "you're coming home" : 'Something merry is coming'}</div>
          </div>
          <div style={{ padding: '12px 25px', borderRadius: 999, background: '#1f5f3f', color: '#fff', fontSize: 26 }}>
            {hint}
          </div>
        </div>
      </div>
    ),
    { ...size, headers: { 'Cache-Control': 'private, no-store' } },
  );
}
