import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { verifiedInvestorIdentity } from "./eligibility.ts";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
// ---- Alerting (best effort, never blocks the user flow) ----
const alertOwner = async (subject: string, lines: string[]) => {
  const text = `${subject}\n\n${lines.join("\n")}`;

  const waTo = Deno.env.get("INVESTOR_ALERT_WHATSAPP");
  const sid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const token = Deno.env.get("TWILIO_AUTH_TOKEN");
  const smsFrom = Deno.env.get("TWILIO_PHONE_NUMBER");

  if (waTo && sid && token) {
    const sendTwilio = async (from: string, to: string) => {
      const form = new URLSearchParams();
      form.append("From", from);
      form.append("To", to);
      form.append("Body", text.slice(0, 1400));
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: form,
        },
      );
      if (!res.ok) console.error("twilio alert failed", from, res.status, await res.text());
      return res.ok;
    };

    const plain = waTo.replace(/^whatsapp:/, "");
    try {
      const waOk = await sendTwilio("whatsapp:+14155238886", `whatsapp:${plain}`);
      // WhatsApp needs a joined sandbox/approved sender; fall back to SMS so the alert always lands.
      if (!waOk && smsFrom) await sendTwilio(smsFrom, plain);
    } catch (e) {
      console.error("whatsapp alert error", e instanceof Error ? e.message : e);
    }
  }


  const mailTo = Deno.env.get("INVESTOR_ALERT_EMAIL");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (mailTo && resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Investor Room <onboarding@resend.dev>",
          to: [mailTo],
          subject,
          text,
        }),
      });
      if (!res.ok) console.error("email alert failed", res.status, await res.text());
    } catch (e) {
      console.error("email alert error", e instanceof Error ? e.message : e);
    }
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    if (!["join", "status"].includes(body.action)) return json({ error: "Registration is required. Old codes and room passes are retired." }, 403);
    const auth = req.headers.get("Authorization") || "";
    const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: { user }, error: authError } = await caller.auth.getUser();
    if (authError || !user) return json({ error: "Register or sign in to continue" }, 401);
    const { data: admin } = await caller.rpc("is_current_user_admin");
    if (admin === true) return json({ admin: true, verified: true });
    let autoConfirm: boolean | null = null;
    try {
      const settings = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/settings`, { headers: { apikey: Deno.env.get("SUPABASE_ANON_KEY")! } });
      if (settings.ok) autoConfirm = (await settings.json()).mailer_autoconfirm;
    } catch { /* Fail closed. */ }
    // getUser above has validated this bearer with Auth before reading its signed claims.
    let methods: string[] = [];
    try {
      const part = auth.replace(/^Bearer /i, "").split(".")[1];
      const claims = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
      if (claims.sub === user.id) methods = (claims.amr || []).map((m: { method: string }) => m.method);
    } catch { /* No proof means no membership. */ }
    const { data: member, error: readError } = await caller.from("investor_members").select("full_name,company,email,accepted_at,revoked_at").eq("user_id", user.id).maybeSingle();
    if (readError) return json({ error: "Could not check membership" }, 500);
    const verified = !!(member && member.email === user.email) || verifiedInvestorIdentity(user, autoConfirm, methods);
    if (body.action === "status") return json({ verified, member });
    if (member?.revoked_at) return json({ error: "Your investor access has been removed" }, 403);
    if (!verified) return json({ error: "A verified email is required. Use Continue with Google, or confirm your email when email confirmation is enabled." }, 403);
    const parsed = z.object({ fullName: z.string().trim().min(2).max(120), company: z.string().trim().max(160).optional(), agreed: z.literal(true) }).safeParse(body);
    if (!parsed.success) return json({ error: "Enter your full name and accept the confidentiality terms" }, 400);
    if (member) return json({ joined: true });
    const service = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { error } = await service.from("investor_members").insert({ user_id: user.id, full_name: parsed.data.fullName, company: parsed.data.company || null, email: user.email!, ip_address: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null });
    if (error) {
      if (error.code === "23505") return json({ error: "Membership already exists; refresh to check your access" }, 409);
      return json({ error: "Could not record your registration" }, 500);
    }
    await alertOwner("Registered investor joined", [`Name: ${parsed.data.fullName}`, `Company: ${parsed.data.company || "-"}`, `Email: ${user.email}`, "Verified account; confidentiality terms accepted."]);
    return json({ joined: true });
  } catch { return json({ error: "Could not process your request" }, 400); }
});
