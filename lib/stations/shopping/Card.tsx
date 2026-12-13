import { personById } from '../../family';
import type { CardProps } from '../types';
import { catalog } from './catalog';
import { checkShopping } from './check';
import type { ShoppingPlan } from './input';
import { receiptCss, styles } from './receipt-style';

export function ShoppingCard({ output, family, person }: CardProps<ShoppingPlan>) {
  if (!checkShopping(output, { family, personId: person.id }).ok) return null;
  const giftee = personById(family, output.gifteeId);
  return (
    <div className={styles.receipt}>
      <style href="shopping-receipt" precedence="default">{receiptCss}</style>
      <div className={styles.header}>
        <p className={styles.stamp}>North Pole · Private list</p>
        <h3 className={styles.title}>Gift list for <em>{giftee?.name}</em></h3>
        <p className={styles.note}>Just for you. Prices are estimates in USD.</p>
      </div>
      <ul aria-label="Shopping items" role="list" className={styles.items}>
        {output.itemIds.map((id) => {
          const item = catalog.get(id)!;
          return (
            <li className={styles.item} key={id}>
              <div>
                <h4>{item.title}</h4>
                <p>Where to buy: {item.shop}</p>
              </div>
              <span className={styles.price}>${item.price}</span>
            </li>
          );
        })}
      </ul>
      <p className={styles.summary}>
        <strong>Estimated total: ${output.total}</strong>
        <span>of ${person.answers?.budget} budget</span>
      </p>
    </div>
  );
}
