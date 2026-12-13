import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from 'ai';
import { getByPersonToken } from '../../../../lib/store';
import { readyInviteStations } from '../ready-stations';

type UnwrapMessage = UIMessage<unknown, { station: string }>;

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await getByPersonToken(token);
  const stations = found ? readyInviteStations(found.family, found.person) : [];
  const headers = { 'Cache-Control': 'private, no-store' };
  if (stations.length === 0) return new Response(null, { status: 404, headers });

  // Stream readiness, never drafts or family data. The invite renders the already-checked Cards.
  const stream = createUIMessageStream<UnwrapMessage>({
    async execute({ writer }) {
      for (const [index, station] of stations.entries()) {
        if (index > 0) await new Promise((resolve) => setTimeout(resolve, 160));
        if (request.signal.aborted) return;
        writer.write({ type: 'data-station', data: station.id, transient: true });
      }
    },
  });

  return createUIMessageStreamResponse({ stream, headers });
}
