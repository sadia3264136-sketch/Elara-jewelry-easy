// Server-only. Always dynamically import this from inside a server
// function handler (never top-level in a *.functions.ts file) so the
// RESEND_API_KEY never ends up in the client bundle.

export async function sendAdminEmail(subject: string, html: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
  const from = process.env.EMAIL_FROM || "Élara Orders <onboarding@resend.dev>";

  if (!apiKey || !to) {
    // Not configured — don't block the order flow over a missing email
    // integration, just skip silently. (Logged so it's visible in Vercel's
    // function logs if someone's wondering why no email arrived.)
    console.warn("Email not sent — RESEND_API_KEY or ADMIN_NOTIFY_EMAIL/ADMIN_EMAIL is not set.");
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("Resend email failed:", res.status, text);
    }
  } catch (e) {
    console.error("Resend email request threw:", e);
  }
}
