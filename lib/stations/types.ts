import type { ReactNode } from 'react';
import type { CheckResult } from '../check';
import type { Family, Person } from '../types';

export type StationCtx = { family: Family; personId: string };

export type CardProps<O> = {
  output: O;
  family: Family;
  person: Person;
  /** True on the station's own page (/p/<token>/<id>), false on the invite overview. */
  full: boolean;
};

/**
 * One section of a person's invite. The factory runs every registered station per person:
 * generate -> check -> retry once with the reasons -> blocked with the reasons.
 */
export type Station<I = any, O = any> = {
  id: string;
  title: string;
  emoji: string;
  /** Interest words this station serves; used to pick which station leads each invite. */
  tags: string[];
  /** Optional custom lead score; defaults to matching tags against the person's interests and likes. */
  relevance?: (family: Family, personId: string) => number;
  /** Only the data this station may use for this person, or null when it does not apply yet. */
  buildInput: (family: Family, personId: string) => I | null;
  generate: (input: I, feedback: string[]) => Promise<O>;
  /** Deterministic, no model. A failing check never reaches the screen. */
  check: (output: O, ctx: StationCtx) => CheckResult;
  Card: (props: CardProps<O>) => ReactNode;
};
