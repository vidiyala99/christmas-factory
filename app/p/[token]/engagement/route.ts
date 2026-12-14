import { z } from 'zod';
import { appendEngagement } from '@/lib/engagement';
import { stationById } from '@/lib/stations';
import { getByPersonToken, updateFamily } from '@/lib/store';

const eventSchema = z.strictObject({ section: z.string().min(1).max(32) });

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await getByPersonToken(token);
  if (!found) return new Response(null, { status: 404 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return new Response(null, { status: 400 });

  const { section } = parsed.data;
  const { family, person } = found;
  if (section !== 'invite' && section !== 'answer') {
    const station = stationById(section);
    if (!station || !family.approved || person.stations?.[section]?.status !== 'ready') {
      return new Response(null, { status: 400 });
    }
  }
  if (section === 'invite' && (!family.approved || person.status !== 'ready')) {
    return new Response(null, { status: 400 });
  }

  await updateFamily(family.id, (current) => {
    const me = current.people.find((p) => p.id === person.id);
    if (me) appendEngagement(me, { kind: 'open', section, at: new Date().toISOString() });
  });
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'private, no-store' } });
}
