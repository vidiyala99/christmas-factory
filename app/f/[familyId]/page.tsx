import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { familyLinkPeople, returningInvite } from '@/lib/family-link';
import { getFamily } from '@/lib/store';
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
      <section className="card festive">
        <p className="eyebrow">Christmas Factory</p>
        <h1>Invites are still being wrapped</h1>
        <p>Check back here after the organizer approves them.</p>
      </section>
    );
  }

  const token = await returningInvite(family, (await cookies()).get('family-claim')?.value);
  if (token) redirect(`/p/${token}`);

  const people = await familyLinkPeople(family);
  const { taken } = await searchParams;
  return (
    <>
      <header className="hero">
        <p className="eyebrow">Christmas Factory</p>
        <h1>Find your Christmas invite <span aria-hidden="true">🎁</span></h1>
        <p className="lede">Tap your name to open your invite. We&apos;ll remember you on this device.</p>
      </header>
      {taken === '1' && <p className="notice" role="status">That name has already been claimed on another device.</p>}
      <section className="card festive" aria-label="Family names">
        <form action={selectName.bind(null, familyId)}>
          <ul className="people">
            {people.map(({ id, name, taken }) => (
              <li key={id} className="spread">
                {taken ? (
                  <><strong>{name}</strong><span className="badge waiting">Taken</span></>
                ) : (
                  <button className="btn primary" type="submit" name="personId" value={id}>{name}</button>
                )}
              </li>
            ))}
          </ul>
        </form>
      </section>
      <p className="hint">Already claimed on another device? Ask your organizer to reset your name.</p>
    </>
  );
}
