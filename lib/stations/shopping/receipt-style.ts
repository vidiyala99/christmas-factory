export const styles = {
  receipt: 'shopping-receipt',
  header: 'shopping-receipt-header',
  stamp: 'shopping-receipt-stamp',
  title: 'shopping-receipt-title',
  note: 'shopping-receipt-note',
  item: 'shopping-receipt-item',
  items: 'shopping-receipt-items',
  price: 'shopping-receipt-price',
  summary: 'shopping-receipt-summary',
};

export const receiptCss = `
.${styles.receipt} {
  --receipt-paper: #fff9ed;
  --receipt-red: #a3172b;
  --receipt-pine: #1d4a37;
  --receipt-ink: #2b1b15;
  --receipt-muted: #5f4a3e;
  --receipt-rule: #c9b6a1;
  position: relative;
  margin: 0.85rem 0;
  padding: clamp(1rem, 4vw, 2rem);
  border-top: 0.4rem solid transparent;
  background:
    linear-gradient(165deg, #fffcf5, var(--receipt-paper)) padding-box,
    repeating-linear-gradient(135deg, var(--receipt-red) 0 0.5rem, #f4e4cd 0.5rem 1rem, var(--receipt-pine) 1rem 1.5rem, #f4e4cd 1.5rem 2rem) border-box;
  color: var(--receipt-ink);
  box-shadow: 0 0.75rem 1.5rem -1rem #503b34;
  font-variant-numeric: tabular-nums;
}

.${styles.receipt}::after {
  position: absolute;
  inset: auto 0 -0.4rem;
  height: 0.45rem;
  background: conic-gradient(from 135deg at 50% 0, var(--receipt-paper) 90deg, transparent 0) center / 0.9rem 100% repeat-x;
  content: '';
}

.${styles.header} {
  margin-bottom: 1.05rem;
}

.${styles.stamp} {
  display: inline-block;
  margin: 0 0 0.85rem;
  padding: 0.28rem 0.45rem;
  border: 1px solid currentColor;
  color: var(--receipt-red);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  line-height: 1.2;
  text-transform: uppercase;
  transform: rotate(-3deg);
}

.${styles.title} {
  margin: 0 0 0.35rem;
  color: var(--receipt-ink);
  font: 700 clamp(1.5rem, 5.5vw, 2.35rem) / 1.12 var(--display, Georgia, serif);
  overflow-wrap: anywhere;
}

.${styles.title} em {
  color: var(--receipt-red);
}

.${styles.note},
.${styles.item} p {
  margin: 0;
  color: var(--receipt-muted);
  font-size: 0.84rem;
}

.${styles.items} {
  margin: 0;
  padding: 0;
  border-top: 1px dashed var(--receipt-rule);
  list-style: none;
}

.${styles.item} {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 0.65rem;
  padding: 0.7rem 0;
  border-bottom: 1px dashed var(--receipt-rule);
}

.${styles.item} h4 {
  margin: 0 0 0.15rem;
  color: var(--receipt-ink);
  font-size: 0.98rem;
  line-height: 1.25;
}

.${styles.price} {
  color: var(--receipt-pine);
  font-weight: 700;
}

.${styles.summary} {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  margin: 0;
  padding-top: 0.9rem;
  color: var(--receipt-pine);
}

.${styles.summary} strong {
  font: 700 clamp(1.2rem, 4.3vw, 1.6rem) / 1.2 var(--display, Georgia, serif);
}

.${styles.summary} span {
  padding: 0.1rem 0.55rem;
  border-radius: 1rem;
  background: #e7ede3;
  font-size: 0.84rem;
  font-weight: 600;
}
`;
