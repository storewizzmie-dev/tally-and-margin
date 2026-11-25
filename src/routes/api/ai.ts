import { createFileRoute } from '@tanstack/react-router';
import { processAiRequest } from '@/server/ai-core';

export const Route = createFileRoute('/api/ai')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json().catch(() => ({}));
          const result = await processAiRequest(body);
          return Response.json(result.body, { status: result.status });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          return Response.json({ error: `Server AI error: ${msg}` }, { status: 500 });
        }
      },
    },
  },
});
