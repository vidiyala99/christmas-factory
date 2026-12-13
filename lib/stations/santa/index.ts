import { checkPage } from '../../check';
import { inputFor } from '../../factory-input';
import { generatePage, type GenerateInput } from '../../generate';
import { personById } from '../../family';
import type { Page } from '../../types';
import type { Station } from '../types';
import { SantaCard } from './Card';

export const santa: Station<GenerateInput, Page> = {
  id: 'santa',
  title: 'Secret Santa',
  emoji: '🎁',
  tags: ['secret santa', 'gifts', 'presents', 'christmas'],
  buildInput(family, personId) {
    const person = personById(family, personId);
    return person ? inputFor(family, person) : null;
  },
  async generate(input, feedback) {
    return (await generatePage(input, feedback)).page;
  },
  check: (output, ctx) => checkPage(output, ctx),
  Card: SantaCard,
};
