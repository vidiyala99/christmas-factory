export const LIKES = ['Books', 'Cooking', 'Games', 'Tech', 'Music', 'Outdoors', 'Art', 'Cozy stuff'] as const;
export type Like = (typeof LIKES)[number];

export const BUDGETS = [20, 50, 100] as const;
export type Budget = (typeof BUDGETS)[number];

export const MIN_PEOPLE = 3;
export const MAX_PEOPLE = 20;
export const MAX_MEMORY_CHARS = 280;

export type Answers = {
  likes: Like[];
  words: string;
  budget: Budget;
  answeredAt: string;
};

export type Memory = {
  id: string;
  authorId: string;
  withId: string;
  text: string;
};

export type GiftIdea = { title: string; why: string; price: number };
export type MemoryCard = { memoryId: string; text: string };

export type Page = {
  greeting: string;
  gifteeName: string;
  gifts: GiftIdea[];
  memories: MemoryCard[];
};

export type PersonStatus = 'waiting' | 'answered' | 'ready' | 'blocked';
export type GeneratorKind = 'ai' | 'template';

export type Person = {
  id: string;
  name: string;
  token: string;
  gifteeId: string;
  status: PersonStatus;
  answers?: Answers;
  page?: Page;
  blockReasons?: string[];
  generator?: GeneratorKind;
  builtAt?: string;
};

export type RebuildLog = {
  at: string;
  reason: string;
  rebuilt: string[];
};

export type Family = {
  id: string;
  orgToken: string;
  createdAt: string;
  approved: boolean;
  people: Person[];
  memories: Memory[];
  lastRebuild?: RebuildLog;
};
