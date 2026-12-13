import type { CardProps } from '../types';
import { activities } from './activities';
import type { PlansOutput } from './generate';

export function PlansCard({ output, family }: CardProps<PlansOutput>) {
  const names = new Map(family.people.map(({ id, name }) => [id, name]));
  return (
    <div style={{ overflowWrap: 'anywhere' }}>
      <p className="hint">A few ideas for your time together.</p>
      {output.plans.map(({ activity, interest, companionIds }) => (
        <div className="memory-card" key={activity}>
          <h3>{activities[activity].title}: {interest}</h3>
          <p style={{ margin: 0 }}>{activities[activity].detail}</p>
          <p className="cite"><strong>Invite:</strong> {companionIds.map((id) => names.get(id)).join(', ')}</p>
        </div>
      ))}
    </div>
  );
}
