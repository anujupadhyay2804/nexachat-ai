import type { Route } from "./+types/api.fetch-models";

export async function action({ request }: Route.ActionArgs) {
  const { apiKey, baseUrl, type } = await request.json() as {
    apiKey: string;
    baseUrl: string;
    type: string;
  };

  if (!apiKey || !baseUrl) {
    return Response.json({ error: "Missing apiKey or baseUrl" }, { status: 400 });
  }

  try {
    if (type === "anthropic") {
      // Anthropic models list
      const resp = await fetch("https://api.anthropic.com/v1/models", {
        headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      });
      if (!resp.ok) return Response.json({ error: "Failed to fetch Anthropic models" }, { status: resp.status });
      const data = await resp.json() as any;
      const models = data.data?.map((m: any) => m.id) ?? [];
      return Response.json({ models });

    } else if (type === "google") {
      // Google Gemini models
      const resp = await fetch(`${baseUrl}/models?key=${apiKey}`);
      if (!resp.ok) return Response.json({ error: "Failed to fetch Gemini models" }, { status: resp.status });
      const data = await resp.json() as any;
      const models = data.models
        ?.filter((m: any) => m.supportedGenerationMethods?.includes("generateContent"))
        .map((m: any) => m.name.replace("models/", "")) ?? [];
      return Response.json({ models });

    } else {
      // OpenAI-compatible
      const resp = await fetch(`${baseUrl}/models`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!resp.ok) return Response.json({ error: "Failed to fetch models" }, { status: resp.status });
      const data = await resp.json() as any;
      const models = (data.data ?? []).map((m: any) => m.id).sort();
      return Response.json({ models });
    }
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
