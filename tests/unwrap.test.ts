import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../app/p/[token]/unwrap/route';
import { newFamily } from '../lib/family';
import { getByPersonToken } from '../lib/store';
import type { PersonStatus } from '../lib/types';

vi.mock('../lib/store', () => ({ getByPersonToken: vi.fn() }));
vi.mock('../lib/stations', () => ({ STATIONS: [{ id: 'santa' }, { id: 'baking' }, { id: 'tree' }] }));

function fixture(approved: boolean, status: PersonStatus = 'ready') {
  const family = newFamily(['Ada', 'Bram', 'Cleo']);
  family.approved = approved;
  const [person] = family.people;
  person.status = status;
  person.lead = 'baking';
  person.stations = {
    santa: { status: 'ready', output: { giftee: 'private' }, attempts: 1 },
    baking: { status: 'ready', output: 'pie', attempts: 1 },
    tree: { status: 'blocked', reasons: ['not checked'], attempts: 2 },
  };
  vi.mocked(getByPersonToken).mockResolvedValue({ family, person });
  return person.token;
}

function unwrap(token: string) {
  return GET(new Request(`https://christmas.example/p/${token}/unwrap`), {
    params: Promise.resolve({ token }),
  });
}

afterEach(() => vi.resetAllMocks());

describe('invite unwrap stream', () => {
  it('streams only approved ready identifiers, lead first', async () => {
    const response = await unwrap(fixture(true));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('content-type')).toContain('text/event-stream');
    const events = (await response.text())
      .split('\n')
      .filter((line) => line.startsWith('data: {'))
      .map((line) => JSON.parse(line.slice(6)));
    expect(events).toEqual([
      { type: 'data-station', data: 'baking', transient: true },
      { type: 'data-station', data: 'santa', transient: true },
    ]);
  });

  it.each([[false, 'ready'], [true, 'blocked']] as const)(
    'does not stream when approved=%s and status=%s',
    async (approved, status) => {
      const response = await unwrap(fixture(approved, status));
      expect(response.status).toBe(404);
      expect(await response.text()).toBe('');
    },
  );
});
