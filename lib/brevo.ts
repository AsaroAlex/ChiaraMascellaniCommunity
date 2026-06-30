// Integrazione Brevo (email transazionale + newsletter) e verifica Cloudflare Turnstile.
// NB: scaffolding — logica di base pronta, da rifinire in fase implementativa.
// Nessun segreto reale: tutte le chiavi arrivano da env.

const BREVO_API = "https://api.brevo.com/v3";

function brevoHeaders(): Record<string, string> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY mancante");
  return {
    "api-key": apiKey,
    "content-type": "application/json",
    accept: "application/json",
  };
}

// Form contatti → email transazionale al destinatario CONTACT_TO_EMAIL.
export async function sendContactEmail(params: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  const to = process.env.CONTACT_TO_EMAIL;
  if (!to) throw new Error("CONTACT_TO_EMAIL mancante");
  await fetch(`${BREVO_API}/smtp/email`, {
    method: "POST",
    headers: brevoHeaders(),
    body: JSON.stringify({
      to: [{ email: to }],
      sender: { email: to, name: "Sito Chiara Mascellani" },
      replyTo: { email: params.email, name: params.name },
      subject: `Nuovo messaggio da ${params.name}`,
      textContent: params.message,
    }),
  });
}

// Iscrizione newsletter con double opt-in (template DOI lato Brevo).
export async function subscribeNewsletter(email: string): Promise<void> {
  const listId = process.env.BREVO_NEWSLETTER_LIST_ID;
  if (!listId) throw new Error("BREVO_NEWSLETTER_LIST_ID mancante");
  await fetch(`${BREVO_API}/contacts/doubleOptinConfirmation`, {
    method: "POST",
    headers: brevoHeaders(),
    body: JSON.stringify({
      email,
      includeListIds: [Number(listId)],
      // TODO: impostare il templateId del Double Opt-In configurato su Brevo
      templateId: 0,
      redirectionUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "",
    }),
  });
}

// Verifica server-side del token Cloudflare Turnstile (anti-spam, senza cookie).
export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("TURNSTILE_SECRET_KEY mancante");
  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, response: token, remoteip: ip }),
    },
  );
  const data = (await res.json()) as { success: boolean };
  return data.success === true;
}
