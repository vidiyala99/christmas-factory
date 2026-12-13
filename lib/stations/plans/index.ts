import { tagScore } from '../../lead';
import type { Station } from '../types';
import { plansTags } from './activities';
import { PlansCard } from './Card';
import { checkPlans, plansInput } from './check';
import { generatePlans, type PlansInput, type PlansOutput } from './generate';

export const plans: Station<PlansInput, PlansOutput> = {
  id: 'plans',
  title: 'Holiday plans',
  emoji: '📅',
  tags: plansTags,
  relevance(family, personId) {
    const input = plansInput({ family, personId });
    return input ? tagScore(plansTags, input.interests) || 0.5 : 0;
  },
  buildInput: (family, personId) => plansInput({ family, personId }),
  generate: generatePlans,
  check: checkPlans,
  Card: PlansCard,
};
