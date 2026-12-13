import "server-only";

export const mailConfigured = !!(process.env.SMTP_USER && process.env.SMTP_PASS);

// Sends a plain-text email over SMTP (defaults to Gmail). Without SMTP settings it only logs the mail.
export async function sendMail(to: string, subject: string, text: string, opts: { replyTo?: string } = {}): Promise<boolean> {
  if (!mailConfigured) {
    console.log(`\n[mail:dev] To: ${to}${opts.replyTo ? `\nReply-To: ${opts.replyTo}` : ""}\nSubject: ${subject}\n\n${text}\n`);
    return false;
  }
  const nodemailer = (await import("nodemailer")).default;
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({
    from: process.env.MAIL_FROM || `The Munich Circuit <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    replyTo: opts.replyTo,
  });
  return true;
}
