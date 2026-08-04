import type { Route } from "./+types/api.image-gen";

const STYLE_PROMPTS: Record<string, string> = {
  Auto: "",
  Photo: "photorealistic, photograph, DSLR quality, sharp focus, high resolution",
  Anime: "anime art style, vibrant colors, cel-shaded, Studio Ghibli inspired",
  Digital: "digital art, concept art, artstation trending, detailed illustration",
  Painting: "oil painting, classical art, brushstrokes, canvas texture, masterpiece",
  "3D": "3D render, octane render, cinema4d, volumetric lighting, hyper realistic",
  Sketch: "pencil sketch, hand-drawn, line art, charcoal drawing, artistic",
  Watercolor: "watercolor painting, soft edges, flowing colors, artistic brushwork",
};

export async function action({ request, context }: Route.ActionArgs) {
  const body = await request.json() as { prompt: string; style?: string; size?: string };
  const { prompt, style = "Auto", size = "1024x1024" } = body;

  const styleModifier = STYLE_PROMPTS[style] || "";
  const fullPrompt = styleModifier ? `${prompt}, ${styleModifier}` : prompt;

  const workersai = (context.cloudflare.env as any).AI;

  try {
    const response = await (workersai as any).run(
      "@cf/stabilityai/stable-diffusion-xl-base-1.0",
      { prompt: fullPrompt }
    );

    // response is an ArrayBuffer containing PNG image data
    return new Response(response, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || "Image generation failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
