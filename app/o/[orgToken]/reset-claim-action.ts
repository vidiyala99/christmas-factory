'use server';

import { revalidatePath } from 'next/cache';
import { resetFamilyInvite } from '@/lib/family-link';

export async function resetClaimAction(orgToken: string, personId: string): Promise<void> {
  if (await resetFamilyInvite(orgToken, personId)) revalidatePath(`/o/${orgToken}`);
}
