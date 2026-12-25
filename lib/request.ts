import type { Msg } from "./llm";

/** Parsed JSON body as an object, or null if it is malformed or not an object. */
export async function readBody(req: Request): Promise<Record<string, any> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

/** True for a list of chat messages with a known role and text content. */
export function isHistory(v: unknown): v is Msg[] {
  return Array.isArray(v) && v.every((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string");
}
