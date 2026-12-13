import { personById } from '../../family';
import type { CardProps } from '../types';
import { catalog } from './catalog';
import { checkShopping } from './check';
import type { ShoppingPlan } from './input';

export function ShoppingCard({ output, family, person }: CardProps<ShoppingPlan>) {
  if (!checkShopping(output, { family, personId: person.id }).ok) return null;
  const giftee = personById(family, output.gifteeId);
  return (
    <>
      <h3>Gift list for {giftee?.name}</h3>
      <p className="hint">Just for you. Prices are estimates in USD.</p>
      <ul aria-label="Shopping items" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {output.itemIds.map((id) => {
          const item = catalog.get(id)!;
          return (
            <li className="gift" key={id}>
              <div>
                <h4 style={{ margin: 0 }}>{item.title}</h4>
                <p style={{ margin: 0 }}>Where to buy: {item.shop}</p>
              </div>
              <span className="price">${item.price}</span>
            </li>
          );
        })}
      </ul>
      <p><strong>Estimated total: ${output.total}</strong> of ${person.answers?.budget} budget</p>
    </>
  );
}
