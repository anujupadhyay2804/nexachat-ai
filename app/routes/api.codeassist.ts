import type { Route } from "./+types/api.codeassist";

export async function action({ request, context }: Route.ActionArgs) {
  const { prompt } = await request.json() as { prompt: string };

  const workersai = (context.cloudflare.env as any).AI;

  const stream = await (workersai as any).run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [{ role: "user", content: prompt }],
    stream: true,
    max_tokens: 1024,
  }) as ReadableStream;

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
