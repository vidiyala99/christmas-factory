import { gifterOf, personById } from './family';
import { inputFor } from './factory-input';
import { hasGatewayCredentials } from './generate';
import { leadFor } from './lead';
import { STATIONS } from './stations';
import type { Station } from './stations/types';
import { getFamily, updateFamily } from './store';
import type { Family, GeneratorKind, Page, PersonStatus, StationResult } from './types';

export { inputFor };

export type BuildResult = {
  personId: string;
  /** Snapshot of the inputs the invite was built from; stale results are discarded. */
  inputKey: string;
  status: PersonStatus;
  /** The santa station's output, kept on the person as `page`. */
  page?: Page;
  stations?: Record<string, StationResult>;
  lead?: string;
  blockReasons?: string[];
  generator?: GeneratorKind;
  attempts: number;
  builtAt: string;
};

function inputKey(family: Family, personId: string, stations: Station[]): string {
  const person = personById(family, personId);
  return JSON.stringify([person?.gifteeId, stations.map((s) => [s.id, s.buildInput(family, personId)])]);
}

/** generate -> check -> retry once with the reasons -> blocked with the reasons. */
export async function runStation(station: Station, input: unknown, family: Family, personId: string): Promise<StationResult> {
  let feedback: string[] = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const output = await station.generate(input, feedback);
      const check = station.check(output, { family, personId });
      if (check.ok) return { status: 'ready', output, attempts: attempt };
      feedback = check.reasons;
    } catch (e) {
      feedback = [`${station.title} failed to generate: ${(e as Error).message}`];
    }
  }
  return { status: 'blocked', reasons: feedback, attempts: 2 };
}

/**
 * Builds one person's invite without touching the store: every station whose input is ready
 * runs through the checked loop, then the lead station is picked from the ready ones.
 */
export async function buildPage(
  family: Family,
  personId: string,
  stations: Station[] = STATIONS,
): Promise<BuildResult | null> {
  const person = personById(family, personId);
  if (!person) return null;
  const base = { personId, inputKey: inputKey(family, personId, stations), builtAt: new Date().toISOString() };
  const runnable = stations
    .map((s) => ({ s, input: s.buildInput(family, personId) }))
    .filter((x) => x.input !== null);
  const santaReady = stations.some((s) => s.id === 'santa') ? runnable.some((x) => x.s.id === 'santa') : runnable.length > 0;
  if (!santaReady) return { ...base, status: person.answers ? 'answered' : 'waiting', attempts: 0 };

  const entries = await Promise.all(
    runnable.map(async ({ s, input }) => [s.id, await runStation(s, input, family, personId)] as const),
  );
  const results = Object.fromEntries(entries);
  const blocked = entries.filter(([, r]) => r.status === 'blocked');
  const ready = stations.filter((s) => results[s.id]?.status === 'ready');
  const titleOf = (id: string) => stations.find((s) => s.id === id)?.title ?? id;
  const generator: GeneratorKind = hasGatewayCredentials() ? 'ai' : 'template';
  const attempts = Math.max(...entries.map(([, r]) => r.attempts));
  if (blocked.length) {
    const blockReasons = blocked.flatMap(([id, r]) =>
      (r.reasons ?? []).map((x) => (stations.length > 1 ? `${titleOf(id)}: ${x}` : x)),
    );
    return { ...base, status: 'blocked', stations: results, blockReasons, generator, attempts };
  }
  return {
    ...base,
    status: 'ready',
    stations: results,
    page: results.santa?.output as Page | undefined,
    lead: leadFor(family, personId, ready),
    generator,
    attempts,
  };
}

/** Applies a build result if the person's inputs haven't changed since it started. */
export function applyBuild(family: Family, result: BuildResult, stations: Station[] = STATIONS): boolean {
  const person = personById(family, result.personId);
  if (!person || inputKey(family, person.id, stations) !== result.inputKey) return false;
  person.status = result.status;
  person.page = result.page;
  person.stations = result.stations;
  person.lead = result.lead;
  person.blockReasons = result.blockReasons;
  person.generator = result.generator;
  person.builtAt = result.builtAt;
  return true;
}

/**
 * Rebuilds the given people's invites: generation runs on a snapshot outside the family lock,
 * then results are applied under the lock. Returns the ids whose invites were rebuilt.
 */
export async function rebuild(familyId: string, ids: Iterable<string>, reason?: string): Promise<string[]> {
  const snapshot = await getFamily(familyId);
  if (!snapshot) return [];
  const unique = [...new Set(ids)].filter((id) => personById(snapshot, id));
  const results = (await Promise.all(unique.map((id) => buildPage(snapshot, id)))).filter(
    (r): r is BuildResult => r !== null,
  );
  let applied: string[] = [];
  await updateFamily(familyId, (family) => {
    applied = results.filter((r) => applyBuild(family, r)).map((r) => r.personId);
    if (reason) family.lastRebuild = { at: new Date().toISOString(), reason, rebuilt: applied };
  });
  return applied;
}

/** Invites that can change when this person's answers or memory change. */
export function affectedBy(family: Family, personId: string, previousWithId?: string): string[] {
  const ids = [personId];
  const gifter = gifterOf(family, personId);
  if (gifter) ids.push(gifter.id);
  const memory = family.memories.find((m) => m.authorId === personId);
  if (memory) ids.push(memory.withId);
  if (previousWithId) ids.push(previousWithId);
  return ids;
}
