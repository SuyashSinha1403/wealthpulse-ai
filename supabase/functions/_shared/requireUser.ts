export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** The project's public key, under its old or its new name. */
function publicKey(): string {
  const old = Deno.env.get("SUPABASE_ANON_KEY");
  if (old) return old;
  try {
    return String(Object.values(JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}"))[0] ?? "");
  } catch {
    return "";
  }
}

// A page asks for prices many times a minute, so a checked token is trusted for a minute.
const checked = new Map<string, number>();
const TRUST_MS = 60_000;

/** Returns null for a signed-in person, or the refusal to send back. */
export async function refuseUnlessSignedIn(req: Request): Promise<Response | null> {
  const token = req.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return json({ error: "Please sign in" }, 401);
  if ((checked.get(token) ?? 0) > Date.now()) return null;

  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { apikey: publicKey(), Authorization: `Bearer ${token}` },
  });
  const user = res.ok ? await res.json() : (await res.body?.cancel(), null);
  if (!user?.id) return json({ error: "Please sign in again" }, 401);

  if (checked.size > 500) checked.clear();
  checked.set(token, Date.now() + TRUST_MS);
  return null;
}
