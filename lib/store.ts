import { promises as fs } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import type { Family } from './types';

/**
 * Key/value JSON storage. Uses Vercel Blob when BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID is set, otherwise
 * JSON files under .data/ (or /tmp on Vercel, where the project folder is read-only).
 */
type Backend = {
  kind: 'blob' | 'file';
  read(key: string): Promise<string | null>;
  write(key: string, body: string): Promise<void>;
};

const SAFE_KEY = /^[A-Za-z0-9_\-/]+\.json$/;

function dataDir(): string {
  if (process.env.DATA_DIR) return process.env.DATA_DIR;
  return process.env.VERCEL ? '/tmp/family-santa' : path.join(process.cwd(), '.data');
}

const fileBackend: Backend = {
  kind: 'file',
  async read(key) {
    try {
      return await fs.readFile(path.join(dataDir(), key), 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
  },
  async write(key, body) {
    const file = path.join(dataDir(), key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, body, 'utf8');
    await fs.rename(tmp, file);
  },
};

function blobAccess(): 'public' | 'private' {
  return process.env.BLOB_ACCESS === 'public' ? 'public' : 'private';
}

const blobBackend: Backend = {
  kind: 'blob',
  async read(key) {
    const { get, BlobNotFoundError } = await import('@vercel/blob');
    try {
      const res = await get(`family-santa/${key}`, { access: blobAccess(), useCache: false });
      if (!res || res.statusCode !== 200) return null;
      return await new Response(res.stream).text();
    } catch (e) {
      if (e instanceof BlobNotFoundError) return null;
      throw e;
    }
  },
  async write(key, body) {
    const { put } = await import('@vercel/blob');
    await put(`family-santa/${key}`, body, {
      access: blobAccess(),
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  },
};

function backend(): Backend {
  // Stores connected through Vercel OIDC expose BLOB_STORE_ID instead of a read-write token.
  return process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID ? blobBackend : fileBackend;
}

export function storeKind(): 'blob' | 'file' {
  return backend().kind;
}

async function readJSON<T>(key: string): Promise<T | null> {
  if (!SAFE_KEY.test(key)) return null;
  const raw = await backend().read(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

async function writeJSON(key: string, value: unknown): Promise<void> {
  if (!SAFE_KEY.test(key)) throw new Error(`Unsafe store key: ${key}`);
  await backend().write(key, JSON.stringify(value, null, 2));
}

type TokenEntry = { familyId: string; kind: 'org' | 'person'; personId?: string };
const TOKEN_KEY = /^[A-Za-z0-9_-]{16}$/;

function claimKey(familyId: string, personId: string): string {
  if (!TOKEN_KEY.test(familyId) || !/^p\d+-[A-Za-z0-9_-]{6}$/.test(personId)) {
    throw new Error('Invalid claim key');
  }
  return `claims/${familyId}/${personId}.json`;
}

async function readBlobClaim(key: string) {
  const { get, BlobNotFoundError } = await import('@vercel/blob');
  try {
    const res = await get(`family-santa/${key}`, { access: blobAccess(), useCache: false });
    if (!res || res.statusCode !== 200) return null;
    return { nonce: JSON.parse(await new Response(res.stream).text()) as string, etag: res.blob.etag };
  } catch (e) {
    if (e instanceof BlobNotFoundError) return null;
    throw e;
  }
}

export async function getFamilyClaim(familyId: string, personId: string): Promise<string | null> {
  const key = claimKey(familyId, personId);
  if (storeKind() === 'blob') return (await readBlobClaim(key))?.nonce ?? null;
  return readJSON<string>(key);
}

export async function createFamilyClaim(familyId: string, personId: string, nonce: string): Promise<boolean> {
  const key = claimKey(familyId, personId);
  if (storeKind() === 'blob') {
    const { put, BlobError } = await import('@vercel/blob');
    try {
      await put(`family-santa/${key}`, JSON.stringify(nonce), {
        access: blobAccess(),
        contentType: 'application/json',
        addRandomSuffix: false,
        allowOverwrite: false,
      });
      return true;
    } catch (e) {
      if (e instanceof BlobError && (await readBlobClaim(key))) return false;
      throw e;
    }
  }

  const file = path.join(dataDir(), key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmp, JSON.stringify(nonce), 'utf8');
    // Publish only a complete record, and only if another process hasn't already claimed this name.
    await fs.link(tmp, file);
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw e;
  } finally {
    await fs.rm(tmp, { force: true });
  }
}

export async function clearFamilyClaim(familyId: string, personId: string): Promise<void> {
  const key = claimKey(familyId, personId);
  if (storeKind() === 'file') {
    await fs.rm(path.join(dataDir(), key), { force: true });
    return;
  }

  const claim = await readBlobClaim(key);
  if (!claim) return;
  const { del, BlobNotFoundError, BlobPreconditionFailedError } = await import('@vercel/blob');
  try {
    await del(`family-santa/${key}`, { ifMatch: claim.etag });
  } catch (e) {
    if (!(e instanceof BlobNotFoundError || e instanceof BlobPreconditionFailedError)) throw e;
  }
}

export async function getFamily(id: string): Promise<Family | null> {
  if (!TOKEN_KEY.test(id)) return null;
  return readJSON<Family>(`families/${id}.json`);
}

export async function saveFamily(family: Family): Promise<void> {
  await writeJSON(`families/${family.id}.json`, family);
}

export async function registerToken(token: string, entry: TokenEntry): Promise<void> {
  await writeJSON(`tokens/${token}.json`, entry);
}

/** Saves a new family and indexes its organizer and person tokens. */
export async function createFamily(family: Family): Promise<void> {
  await saveFamily(family);
  await Promise.all([
    registerToken(family.orgToken, { familyId: family.id, kind: 'org' }),
    ...family.people.map((p) => registerToken(p.token, { familyId: family.id, kind: 'person', personId: p.id })),
  ]);
}

export async function getFamilyByOrgToken(token: string): Promise<Family | null> {
  if (!TOKEN_KEY.test(token)) return null;
  const entry = await readJSON<TokenEntry>(`tokens/${token}.json`);
  if (!entry || entry.kind !== 'org') return null;
  return getFamily(entry.familyId);
}

export async function getByPersonToken(token: string) {
  if (!TOKEN_KEY.test(token)) return null;
  const entry = await readJSON<TokenEntry>(`tokens/${token}.json`);
  if (!entry || entry.kind !== 'person') return null;
  const family = await getFamily(entry.familyId);
  const person = family?.people.find((p) => p.id === entry.personId);
  return family && person ? { family, person } : null;
}

// Serializes read-modify-write per family within this process so concurrent answers
// don't overwrite each other.
const locks = new Map<string, Promise<unknown>>();

export async function updateFamily(id: string, mutate: (f: Family) => void | Promise<void>): Promise<Family> {
  const prev = locks.get(id) ?? Promise.resolve();
  const run = prev.catch(() => {}).then(async () => {
    const family = await getFamily(id);
    if (!family) throw new Error('Family not found');
    await mutate(family);
    await saveFamily(family);
    return family;
  });
  locks.set(id, run);
  try {
    return await run;
  } finally {
    if (locks.get(id) === run) locks.delete(id);
  }
}
