import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { familyLinkPeople, returningInvite } from '@/lib/family-link';
import { getFamily } from '@/lib/store';
import styles from '@/app/family-link.module.css';
import { selectName } from './actions';

export const dynamic = 'force-dynamic';

export default async function FamilyLinkPage({
  params,
  searchParams,
}: {
  params: Promise<{ familyId: string }>;
  searchParams: Promise<{ taken?: string }>;
}) {
  const { familyId } = await params;
  const family = await getFamily(familyId);
  if (!family) notFound();

  if (!family.approved) {
    return (
      <section className={styles.parcel}>
        <div className={styles.wrapping} aria-hidden="true" />
        <div className={styles.body}>
          <p className={styles.kicker}>Christmas Factory · Family parcel</p>
          <h1 className={styles.title}>Invites are still being <em>wrapped</em></h1>
          <p className={styles.intro}>Check back here after the organizer approves them.</p>
        </div>
      </section>
    );
  }

  const token = await returningInvite(family, (await cookies()).get('family-claim')?.value);
  if (token) redirect(`/p/${token}`);

  const people = await familyLinkPeople(family);
  const { taken } = await searchParams;
  return (
    <article className={styles.parcel}>
      <div className={styles.wrapping} aria-hidden="true" />
      <div className={`${styles.body} ${styles.chooserBody}`}>
        <header>
          <p className={styles.kicker}>Christmas Factory · Family parcel</p>
          <h1 className={styles.title}>Find your <em>Christmas invite</em></h1>
          <p className={styles.intro}>Tap your name to open your invite. We&apos;ll remember you on this device.</p>
        </header>
        <section aria-labelledby="family-names">
          {taken === '1' && (
            <p className={styles.conflict} role="status">That name has already been claimed on another device.</p>
          )}
          <h2 id="family-names" className={styles.listHeading}>Name tags</h2>
          <form action={selectName.bind(null, familyId)}>
            <ul className={styles.names} role="list">
              {people.map(({ id, name, taken }) => (
                <li key={id}>
                  {taken ? (
                    <div className={styles.name}>
                      <strong>{name}</strong>
                      <span className={styles.stamp}>Taken</span>
                    </div>
                  ) : (
                    <button className={styles.claim} type="submit" name="personId" value={id}>
                      <span>{name}</span>
                      <span className={styles.stamp} aria-hidden="true">Open →</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </form>
          <p className={styles.help}>Already claimed on another device? Ask your organizer to reset your name.</p>
        </section>
      </div>
    </article>
  );
}
