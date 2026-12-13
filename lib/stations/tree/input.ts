import type { Family, Relation } from '../../types';

export type TreeMember = {
  id: string;
  name: string;
  relation: Relation | null;
};

export type TreeInput = {
  centerId: string;
  members: TreeMember[];
};

export function treeInput(family: Family, personId: string): TreeInput | null {
  if (!family.people.some((person) => person.id === personId)) return null;
  return {
    centerId: personId,
    members: family.people.map(({ id, name, profile }) => ({
      id,
      name,
      relation: profile?.relation ?? null,
    })),
  };
}
