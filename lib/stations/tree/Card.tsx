import type { CSSProperties } from 'react';
import type { CardProps } from '../types';
import type { TreeOutput } from './generate';

const pine = '#1d4a37';
const red = '#a3172b';
const gold = '#d6a73e';
const branch = '1px solid #8c9e85';
const node: CSSProperties = {
  display: 'grid',
  justifyItems: 'center',
  alignContent: 'start',
  minWidth: 0,
  overflowWrap: 'anywhere',
};
const role: CSSProperties = { color: '#5f4a3e', fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase' };
const name: CSSProperties = { fontFamily: 'var(--display, Georgia, serif)', lineHeight: 1.15, marginTop: '0.4rem' };
const cord: CSSProperties = { height: '0.7rem', width: 0, borderLeft: branch, margin: '0 auto' };

function Ornament({ fill, featured = false }: { fill: string; featured?: boolean }) {
  const size = featured ? 60 : 42;
  return (
    <svg aria-hidden="true" viewBox="0 0 48 52" width={size} height={size + 5}>
      <path d="M24 9V2" stroke="#8c9e85" strokeWidth="1.2" />
      <rect x="19" y="8" width="10" height="7" rx="2" fill={gold} />
      <circle cx="24" cy="32" r="18" fill={fill} stroke={gold} strokeWidth={featured ? 2 : 0.8} />
      <path d="M8 30c6 5 26 5 32 0M9 37c7 4 23 4 30 0" fill="none" stroke="#fffaf0" strokeOpacity=".45" />
      <circle cx="17" cy="23" r="3" fill="#fffaf0" opacity=".5" />
    </svg>
  );
}

export function TreeCard({ output }: CardProps<TreeOutput>) {
  const center = output.members.find(({ id }) => id === output.centerId);
  if (!center) return null;
  const others = output.members.filter(({ id }) => id !== center.id);

  return (
    <figure
      style={{
        margin: '0.8rem 0 1rem',
        padding: 'clamp(0.75rem, 3vw, 1.5rem)',
        textAlign: 'center',
        color: '#2b1b15',
        border: '1px solid #dcc9a8',
        borderRadius: '0.75rem',
        background: 'radial-gradient(ellipse at top, #fffaf0 12%, transparent 80%), #f5ead7',
      }}
    >
      <figcaption style={{ color: '#5f4a3e', fontSize: '0.85rem', margin: '0 auto 0.8rem', maxWidth: '32ch' }}>
        Everyone coming home, with family roles as noted by the organizer.
      </figcaption>
      <div style={node}>
        <Ornament fill={red} featured />
        <strong style={{ ...name, fontSize: '1.35rem', fontStyle: 'italic', color: red }}>{center.name} (you)</strong>
        {center.relation && <small style={role}>{center.relation}</small>}
      </div>
      <div aria-hidden="true" style={{ ...cord, height: '1rem', marginTop: '0.4rem' }} />
      <ul
        role="list"
        aria-label="Other people coming home"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 7rem), 1fr))',
          gap: '1rem 0.25rem',
          margin: 0,
          padding: 0,
          borderTop: branch,
          listStyle: 'none',
        }}
      >
        {others.map(({ id, name: memberName, relation }, i) => (
          <li style={node} key={id}>
            <span aria-hidden="true" style={cord} />
            <Ornament fill={[pine, gold, red][i % 3]} />
            <strong style={name}>{memberName}</strong>
            {relation && <small style={role}>{relation}</small>}
          </li>
        ))}
      </ul>
    </figure>
  );
}
