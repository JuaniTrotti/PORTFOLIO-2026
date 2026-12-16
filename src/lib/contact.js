/**
 * Sends the contact request.
 *
 * The backend does not exist yet. When it does, it only needs to receive
 * `{ email, service }` and send an automatic mail to that address. Until
 * then this is a stub that resolves after a short delay: swap the body for
 *
 *   const res = await fetch("/api/contact", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify({ email, service }),
 *   });
 *   if (!res.ok) throw new Error("Contact request failed");
 */
export async function sendContact({ email, service }) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  return { ok: true, email, service };
}
