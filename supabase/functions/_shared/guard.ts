import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.5";

/** Privileged client. Never returned to callers; use only after checking who is asking. */
export const serviceClient = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

/** Active roles of a user, read server-side. */
export async function activeRoles(userId: string): Promise<string[]> {
  const { data } = await serviceClient()
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("is_active", true);
  return (data ?? []).map((r: { role: string }) => r.role);
}

export const hasAnyRole = (roles: string[], wanted: string[]) => wanted.some((w) => roles.includes(w));

export const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** True only for files kept in this project's own storage. */
export function isOwnStorageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.host === new URL(Deno.env.get("SUPABASE_URL")!).host &&
      u.pathname.startsWith("/storage/v1/object/");
  } catch {
    return false;
  }
}

export const digitsOnly = (phone: string) => String(phone ?? "").replace(/\D/g, "").replace(/^0/, "27");

/** Staff may message anyone; everyone else only their own registered number. */
export async function maySendTo(userId: string, to: string): Promise<boolean> {
  const roles = await activeRoles(userId);
  if (hasAnyRole(roles, ["admin", "marshall", "police", "owner"])) return true;
  const svc = serviceClient();
  const [{ data: profile }, { data: phones }] = await Promise.all([
    svc.from("profiles").select("phone_number").eq("user_id", userId).maybeSingle(),
    svc.from("user_phone_numbers").select("phone_number").eq("user_id", userId),
  ]);
  const own = [profile?.phone_number, ...((phones ?? []).map((p: { phone_number: string }) => p.phone_number))]
    .filter(Boolean).map(digitsOnly);
  return own.includes(digitsOnly(to));
}

export const forbidden = (cors: Record<string, string>, message = "Not allowed") =>
  new Response(JSON.stringify({ error: message }), {
    status: 403, headers: { "Content-Type": "application/json", ...cors },
  });
