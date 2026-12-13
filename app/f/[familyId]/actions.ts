'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { TOKEN_RE } from '@/lib/family';
import { claimFamilyInvite } from '@/lib/family-link';

export async function selectName(familyId: string, formData: FormData): Promise<void> {
  if (!TOKEN_RE.test(familyId)) return;
  const path = `/f/${familyId}`;
  const jar = await cookies();
  const result = await claimFamilyInvite(familyId, String(formData.get('personId') ?? ''), jar.get('family-claim')?.value);
  if (result.status === 'returning') redirect(`/p/${result.token}`);
  if (result.status === 'claimed') {
    jar.set('family-claim', result.cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
      path,
    });
    redirect(`/p/${result.token}`);
  }
  redirect(result.status === 'taken' ? `${path}?taken=1` : path);
}
