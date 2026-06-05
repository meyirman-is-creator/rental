export function getRestApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.azvmotors.kz/";
  return raw.replace(/\/?$/, "");
}

export function getWsApiOrigin(): string {
  return getRestApiOrigin().replace(/^http/i, "ws");
}

/**
 * Base origin for the AI Agent service.
 * Defaults to https://ai-agent.azvmotors.kz/api when NEXT_PUBLIC_AI_AGENT_URL is unset.
 */
export function getAiAgentOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_AI_AGENT_URL ??
    "https://ai-agent.azvmotors.kz/api";
  return raw.replace(/\/?$/, "");
}

/** ws(s):// origin derived from getAiAgentOrigin(). */
export function getAiAgentWsOrigin(): string {
  return getAiAgentOrigin().replace(/^http/i, "ws");
}
