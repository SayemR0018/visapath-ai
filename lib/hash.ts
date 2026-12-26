export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function canonicalEvent(event: {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  detail: string;
  prevHash: string;
}): string {
  return [
    event.id,
    event.at,
    event.actor,
    event.role,
    event.action,
    event.target,
    event.detail,
    event.prevHash,
  ].join("|");
}

export async function hashEvent(event: {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  detail: string;
  prevHash: string;
}): Promise<string> {
  return sha256Hex(canonicalEvent(event));
}

export async function verifyChain(
  events: Array<{
    id: string;
    at: string;
    actor: string;
    role: string;
    action: string;
    target: string;
    detail: string;
    prevHash: string;
    hash: string;
  }>,
): Promise<{ ok: boolean; brokenId: string | null }> {
  let prev = "genesis";
  for (const event of events) {
    if (event.prevHash !== prev) return { ok: false, brokenId: event.id };
    const expected = await hashEvent(event);
    if (expected !== event.hash) return { ok: false, brokenId: event.id };
    prev = event.hash;
  }
  return { ok: true, brokenId: null };
}
