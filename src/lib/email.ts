import { Resend } from "resend";
import { getEnv } from "./env";

export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
}) {
  const env = getEnv();
  if (!env.RESEND_API_KEY) {
    console.info(
      `[email] RESEND_API_KEY is not configured. Would send "${input.subject}" to ${input.to}`,
    );
    return { delivered: false as const };
  }
  const resend = new Resend(env.RESEND_API_KEY);
  const from = env.EMAIL_FROM ?? "Monarch <noreply@localhost>";
  const result = await resend.emails.send({
    from,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });
  if (result.error) {
    throw new Error(result.error.message);
  }
  return { delivered: true as const };
}
