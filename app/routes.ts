import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("chat", "routes/chat.tsx"),
  route("battle-arena", "routes/battle-arena.tsx"),
  route("codeforge", "routes/codeforge.tsx"),
  route("turbo-builder", "routes/turbo-builder.tsx"),
  route("settings", "routes/settings.tsx"),
  route("api/custom-chat", "routes/api.custom-chat.ts"),
  route("api/fetch-models", "routes/api.fetch-models.ts"),
  route("api/battle-arena", "routes/api.battle-arena.ts"),
  route("api/codeassist", "routes/api.codeassist.ts"),
  route("api/image-gen", "routes/api.image-gen.ts"),
] satisfies RouteConfig;
