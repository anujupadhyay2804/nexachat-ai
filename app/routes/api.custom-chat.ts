import type { Route } from "./+types/api.custom-chat";

export async function action({ request }: Route.ActionArgs) {
  const { messages, model, apiKey, baseUrl, type } = await request.json() as {
    messages: Array<{ role: string; content: string }>;
    model: string;
    apiKey: string;
    baseUrl: string;
    type: "openai" | "anthropic" | "google" | "custom";
  };

  if (!apiKey || !model || !messages?.length) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    if (type === "anthropic") {
      // Anthropic Messages API
      const resp = await fetch(`${baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 4096,
          stream: true,
          messages: messages.filter((m) => m.role !== "system"),
          system: messages.find((m) => m.role === "system")?.content,
        }),
      });

      if (!resp.ok) {
        const err = await resp.text();
        return Response.json({ error: `Anthropic error: ${err}` }, { status: resp.status });
      }

      // Transform Anthropic SSE to OpenAI-compatible SSE
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const { readable, writable } = new TransformStream();
      const writer = writable.getWriter();

      (async () => {
        const reader = resp.body!.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value);
            const lines = text.split("\n");
            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.type === "content_block_delta" && parsed.delta?.text) {
                    const chunk = JSON.stringify({ choices: [{ delta: { content: parsed.delta.text } }] });
                    await writer.write(encoder.encode(`data: ${chunk}\n\n`));
                  } else if (parsed.type === "message_stop") {
                    await writer.write(encoder.encode("data: [DONE]\n\n"));
                  }
                } catch {}
              }
            }
          }
        } finally {
          writer.close();
        }
      })();

      return new Response(readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Transfer-Encoding": "chunked",
        },
      });

    } else if (type === "google") {
      // Google Gemini API
      const geminiModel = model.startsWith("models/") ? model : `models/${model}`;
      const resp = await fetch(
        `${baseUrl}/${geminiModel}:streamGenerateContent?key=${apiKey}&alt=sse`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: messages
              .filter((m) => m.role !== "system")
              .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          }),
        }
      );

      if (!resp.ok) {
        const err = await resp.text();
        return Response.json({ error: `Gemini error: ${err}` }, { status: resp.status });
      }

      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const { readable, writable } = new TransformStream();
      const writer = writable.getWriter();

      (async () => {
        const reader = resp.body!.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value);
            const lines = text.split("\n");
            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (content) {
                    const chunk = JSON.stringify({ choices: [{ delta: { content } }] });
                    await writer.write(encoder.encode(`data: ${chunk}\n\n`));
                  }
                } catch {}
              }
            }
          }
        } finally {
          await writer.write(encoder.encode("data: [DONE]\n\n"));
          writer.close();
        }
      })();

      return new Response(readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
        },
      });

    } else {
      // OpenAI-compatible API (OpenAI, Mistral, Groq, DeepSeek, custom, etc.)
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },

[24 more lines in file. Use offset=151 to continue.]