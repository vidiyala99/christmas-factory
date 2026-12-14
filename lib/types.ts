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
  profile?: Profile;
  answers?: Answers;
  page?: Page;
  /** Every station's checked output for this person, by station id. */
  stations?: Record<string, StationResult>;
  /** Station id the invite opens with. */
  lead?: string;
  rsvp?: 'yes';
  /** Recipient-supplied additions, kept separate from the organizer's profile. */
  selfReported?: SelfReportedProfile;
  engagement?: EngagementEvent[];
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

export const DIETS = ['Vegetarian', 'Vegan', 'Gluten-free', 'Nut allergy', 'Dairy-free', 'Egg allergy'] as const;
export type Diet = (typeof DIETS)[number];

export const RELATIONS = ['Parent', 'Sibling', 'Child', 'Grandparent', 'Cousin', 'Partner', 'Aunt/Uncle', 'In-law', 'Friend'] as const;
export type Relation = (typeof RELATIONS)[number];

/** What the organizer knows about one person, parsed from their one line. */
export type Profile = {
  /** The organizer's line, verbatim (without the name). Every other field comes from it. */
  line: string;
  likes: Like[];
  /** Free interests, lowercase: "baking", "anime", "football". */
  interests: string[];
  budget: Budget;
  diet: Diet[];
  relation?: Relation;
  dish?: string;
  memory?: string;
};

/** Memories the organizer wrote have this author id instead of a person id. */
export const ORGANIZER_ID = 'organizer';

export type StationResult = {
  status: 'ready' | 'blocked';
  output?: unknown;
  reasons?: string[];
  attempts: number;
};

export type SelfReportedProfile = {
  likes: Like[];
  /** The recipient's own words, normalized only for whitespace. */
  interests: string;
  diet: Diet[];
  giftIdeas: string;
  updatedAt: string;
};

export type EngagementEvent =
  | { kind: 'open'; section: string; at: string }
  | { kind: 'addition' | 'rsvp'; at: string };
