import type { CSSProperties } from 'react';
import type { CardProps } from '../types';
import type { TreeOutput } from './generate';

const line = '1px solid var(--line, #e7dccb)';
const node: CSSProperties = {
  display: 'grid',
  alignContent: 'center',
  minWidth: 0,
  padding: '0.5rem',
  border: line,
  borderRadius: '0.75rem',
  overflowWrap: 'anywhere',
};

export function TreeCard({ output }: CardProps<TreeOutput>) {
  const center = output.members.find(({ id }) => id === output.centerId);
  if (!center) return null;
  const others = output.members.filter(({ id }) => id !== center.id);

  return (
    <figure style={{ margin: '0 0 1rem', textAlign: 'center' }}>
      <figcaption className="hint">Everyone coming home, with family roles as noted by the organizer.</figcaption>
      <div style={{ ...node, width: 'min(100%, 15rem)', margin: '0.75rem auto 0', background: 'var(--green, #1f5f3f)', color: 'white' }}>
        <strong>{center.name} (you)</strong>
        {center.relation && <small>{center.relation}</small>}
      </div>
      <div aria-hidden="true" style={{ height: '1rem', width: 0, borderLeft: line, margin: '0 auto' }} />
      <ul
        role="list"
        aria-label="Other people coming home"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 8rem), 1fr))',
          gap: '0.5rem',
          margin: 0,
          padding: '0.65rem 0 0',
          borderTop: line,
          listStyle: 'none',
        }}
      >
        {others.map(({ id, name, relation }) => (
          <li style={node} key={id}>
            <strong>{name}</strong>
            {relation && <small>{relation}</small>}
          </li>
        ))}
      </ul>
    </figure>
  );
}
