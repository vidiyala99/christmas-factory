import type { CheckResult } from '../../check';
import type { StationCtx } from '../types';
import { treeSchema } from './generate';
import { treeInput } from './input';

export function checkTree(output: unknown, { family, personId }: StationCtx): CheckResult {
  const expected = treeInput(family, personId);
  if (!expected) return { ok: false, reasons: ['The recipient must be a family member.'] };
  const parsed = treeSchema.safeParse(output);
  if (!parsed.success) return { ok: false, reasons: ['Use only the expected tree fields and relation labels.'] };

  const reasons: string[] = [];
  const { centerId, members } = parsed.data;
  if (centerId !== personId) reasons.push('Center the tree on the invite recipient.');
  const byId = new Map(expected.members.map((member) => [member.id, member]));
  const seen = new Set<string>();
  for (const member of members) {
    if (seen.has(member.id)) reasons.push('List each family member only once.');
    seen.add(member.id);
    const original = byId.get(member.id);
    if (!original) reasons.push('Do not add people outside the family.');
    else if (member.name !== original.name || member.relation !== original.relation) {
      reasons.push('Copy each family member’s name and relation exactly.');
    }
  }
  if (expected.members.some(({ id }) => !seen.has(id))) reasons.push('Include every family member.');
  return reasons.length ? { ok: false, reasons: [...new Set(reasons)] } : { ok: true };
}
