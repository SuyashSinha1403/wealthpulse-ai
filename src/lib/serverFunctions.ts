import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabase } from "@/integrations/supabase/client";

/** Calls one of the app's server functions as the signed-in person. */
export async function callServerFunction(path: string, init: RequestInit = {}): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return fetch(`${SUPABASE_URL}/functions/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
}

/** Today's rate from one currency to another, or null when it can't be read. */
export async function fetchCurrentRate(from: string, to: string): Promise<number | null> {
  if (from === to) return 1;
  try {
    const res = await callServerFunction(`exchange-rate?pairs=${from}-${to}`);
    const json = await res.json();
    const rate = Number(json?.data?.[`${from}-${to}`]?.rate);
    return Number.isFinite(rate) && rate > 0 ? rate : null;
  } catch {
    return null;
  }
}

export const noRateMessage = (from: string, to: string) =>
  `Couldn't get the ${from} to ${to} rate, so nothing was saved. Try again in a minute.`;
