import { createRequestHandler } from "react-router";
import { routeAgentRequest } from "agents";

// Export Durable Objects so Cloudflare can instantiate them
export { ExampleDO } from "./example-do";
export { LocalDataProxyService } from "./data-proxy";
export { ChatSessionsDO } from "./chat-sessions";
export { Chat } from "./chat";

declare module "react-router" {
  export interface AppLoadContext {
    cloudflare: {
      env: Env;
      ctx: ExecutionContext;
      ownerId: string;
    };
  }
}

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE
);

function getCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("Cookie") ?? "";
  const match = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match?.[1];
}

export default {
  async fetch(request, env, ctx) {
    const agentResponse = await routeAgentRequest(request, env);
    if (agentResponse) {
      return agentResponse;
    }

    let ownerId = getCookie(request, "chat-owner");
    const needsCookie = !ownerId;
    if (!ownerId) {
      ownerId = crypto.randomUUID();
    }

    const response = await requestHandler(request, {
      cloudflare: { env, ctx, ownerId },
    });
    if (needsCookie) {
      const newResponse = new Response(response.body, response);
      newResponse.headers.append(
        "Set-Cookie",
        `chat-owner=${ownerId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`
      );
      return newResponse;
    }
    return response;
  },
} satisfies ExportedHandler<Env>;
