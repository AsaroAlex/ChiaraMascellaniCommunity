"use server";

import { sendContactEmail, subscribeNewsletter, verifyTurnstile } from "@/lib/brevo";

// Server Action di scaffolding — anti-spam (Turnstile + honeypot) + invio via Brevo.
// La UI del form verrà implementata in fase successiva.
// TODO: aggiungere rate-limit per IP (es. tramite store condiviso/edge).

export async function submitContact(
  formData: FormData,
): Promise<{ ok: boolean; error?: string }> {
  // honeypot: il campo "company" deve restare vuoto
  const honeypot = formData.get("company");
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { ok: false, error: "spam" };
  }

  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verifyTurnstile(token))) {
    return { ok: false, error: "turnstile" };
  }

  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const message = String(formData.get("message") ?? "");
  await sendContactEmail({ name, email, message });
  return { ok: true };
}

export async function submitNewsletter(
  formData: FormData,
): Promise<{ ok: boolean; error?: string }> {
  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verifyTurnstile(token))) {
    return { ok: false, error: "turnstile" };
  }
  const email = String(formData.get("email") ?? "");
  await subscribeNewsletter(email);
  return { ok: true };
}
