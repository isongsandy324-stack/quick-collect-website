import { randomInt } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const BREVO_SMTP_HOST = "smtp-relay.brevo.com";
const BREVO_SMTP_PORT = 587;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 5;

const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nl2brEscaped(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

interface SupportPayload {
  fullName?: unknown;
  email?: unknown;
  topicId?: unknown;
  topicLabel?: unknown;
  transferRef?: unknown;
  message?: unknown;
  consent?: unknown;
  qcTrap?: unknown; // Honeypot field
  country?: unknown;
  locale?: unknown;
}

interface EmailMessage {
  senderEmail: string;
  senderName: string;
  toEmail: string;
  toName: string;
  replyToEmail: string;
  replyToName: string;
  subject: string;
  html: string;
  text: string;
  tags?: string[];
}

async function sendViaBrevoRest(
  apiKey: string,
  msg: EmailMessage,
): Promise<{ ok: boolean; status: number; detail?: string }> {
  const res = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: msg.senderName, email: msg.senderEmail },
      to: [{ email: msg.toEmail, name: msg.toName }],
      replyTo: { email: msg.replyToEmail, name: msg.replyToName },
      subject: msg.subject,
      htmlContent: msg.html,
      textContent: msg.text,
      tags: msg.tags,
    }),
    cache: "no-store",
  });

  if (res.ok) {
    return { ok: true, status: res.status };
  }

  let detail = "";
  try {
    detail = await res.text();
  } catch {
    detail = res.statusText;
  }
  return { ok: false, status: res.status, detail };
}

async function sendViaBrevoSmtp(
  smtpLogin: string,
  smtpKey: string,
  msg: EmailMessage,
): Promise<{ ok: boolean; status: number; detail?: string }> {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.BREVO_SMTP_HOST?.trim() || BREVO_SMTP_HOST,
      port: Number(process.env.BREVO_SMTP_PORT) || BREVO_SMTP_PORT,
      secure: false, // STARTTLS on 587
      auth: {
        user: smtpLogin,
        pass: smtpKey,
      },
    });

    await transporter.sendMail({
      from: `"${msg.senderName.replace(/"/g, "")}" <${msg.senderEmail}>`,
      to: `"${msg.toName.replace(/"/g, "")}" <${msg.toEmail}>`,
      replyTo: `"${msg.replyToName.replace(/"/g, "")}" <${msg.replyToEmail}>`,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
    });

    return { ok: true, status: 250 };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return { ok: false, status: 500, detail };
  }
}

async function deliverBrevoEmail(
  apiKey: string,
  smtpLogin: string | undefined,
  msg: EmailMessage,
): Promise<{ ok: boolean; status: number; detail?: string }> {
  // Automatically select Brevo SMTP relay when using an xsmtpsib- SMTP key (or when BREVO_SMTP_LOGIN is configured for SMTP)
  const useSmtp =
    apiKey.startsWith("xsmtpsib-") ||
    (!apiKey.startsWith("xkeysib-") && Boolean(smtpLogin));

  if (useSmtp) {
    if (!smtpLogin) {
      return {
        ok: false,
        status: 500,
        detail:
          "Missing BREVO_SMTP_LOGIN in environment for xsmtpsib- SMTP key.",
      };
    }
    return sendViaBrevoSmtp(smtpLogin, apiKey, msg);
  }

  return sendViaBrevoRest(apiKey, msg);
}

export async function POST(request: NextRequest) {
  let body: SupportPayload;
  try {
    body = (await request.json()) as SupportPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  // Silent honeypot trap for bots (logged on server for easy debugging)
  if (typeof body.qcTrap === "string" && body.qcTrap.trim().length > 0) {
    console.warn("[/api/support] Honeypot field triggered; skipping email send.");
    return NextResponse.json({
      ok: true,
      ticketId: `QC-${randomInt(100000, 999999)}`,
    });
  }

  // Per-IP spam rate limiting
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many support requests in a short time. Please wait a few minutes or call +1 (800) 902-7554.",
      },
      { status: 429 },
    );
  }

  // Server-side validation & normalization
  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : "";
  const email =
    typeof body.email === "string" ? body.email.trim().slice(0, 160) : "";
  const topicId =
    typeof body.topicId === "string" ? body.topicId.trim().slice(0, 60) : "";
  const topicLabel =
    typeof body.topicLabel === "string" && body.topicLabel.trim()
      ? body.topicLabel.trim().slice(0, 120)
      : topicId || "General Support";
  const transferRef =
    typeof body.transferRef === "string"
      ? body.transferRef.trim().slice(0, 80)
      : "";
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";
  const consent = body.consent === true;
  const country =
    typeof body.country === "string" ? body.country.trim().slice(0, 60) : "";
  const locale =
    typeof body.locale === "string" ? body.locale.trim().slice(0, 16) : "en";

  if (fullName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 },
    );
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!topicId) {
    return NextResponse.json(
      { ok: false, error: "Please select a support topic." },
      { status: 400 },
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please include at least 10 characters in your message.",
      },
      { status: 400 },
    );
  }
  if (!consent) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please accept the Privacy Policy before sending your message.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.BREVO_API_KEY?.trim();
  const smtpLogin = process.env.BREVO_SMTP_LOGIN?.trim();
  const senderEmail =
    process.env.BREVO_SENDER_EMAIL?.trim() || "support@quickcollects.com";
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || "Quick Collect Support";
  const supportToEmail =
    process.env.SUPPORT_TO_EMAIL?.trim() || "support@quickcollects.com";

  if (!apiKey) {
    console.error("[/api/support] Missing BREVO_API_KEY in environment.");
    return NextResponse.json(
      {
        ok: false,
        error:
          "Support messaging is temporarily unavailable. Please email support@quickcollects.com or call +1 (800) 902-7554.",
      },
      { status: 503 },
    );
  }

  const ticketId = `QC-${randomInt(100000, 999999)}`;
  const submittedAt = new Date().toUTCString();
  const firstName = fullName.split(/\s+/)[0] || fullName;

  // 1. Internal notification email -> support@quickcollects.com (Reply-To customer)
  const supportHtml = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111319;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E5E5E5;">
      <tr>
        <td style="background:#111319;padding:24px 28px;">
          <p style="margin:0;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#FC4E04;font-weight:700;">Quick Collect Help Center</p>
          <h1 style="margin:8px 0 0;font-size:22px;line-height:28px;color:#FFFFFF;font-weight:800;">New Support Message · ${escapeHtml(ticketId)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;line-height:20px;">
            <tr>
              <td style="padding:8px 0;color:#666B7A;width:150px;vertical-align:top;"><strong>Ticket ID</strong></td>
              <td style="padding:8px 0;color:#111319;font-weight:700;">${escapeHtml(ticketId)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666B7A;vertical-align:top;"><strong>Customer</strong></td>
              <td style="padding:8px 0;color:#111319;">${escapeHtml(fullName)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666B7A;vertical-align:top;"><strong>Email</strong></td>
              <td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#D43B00;text-decoration:none;font-weight:600;">${escapeHtml(email)}</a></td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666B7A;vertical-align:top;"><strong>Topic</strong></td>
              <td style="padding:8px 0;color:#111319;">${escapeHtml(topicLabel)}</td>
            </tr>
            ${
              transferRef
                ? `<tr>
              <td style="padding:8px 0;color:#666B7A;vertical-align:top;"><strong>Transfer Ref</strong></td>
              <td style="padding:8px 0;color:#111319;font-family:monospace;">${escapeHtml(transferRef)}</td>
            </tr>`
                : ""
            }
            <tr>
              <td style="padding:8px 0;color:#666B7A;vertical-align:top;"><strong>Region / Locale</strong></td>
              <td style="padding:8px 0;color:#111319;">${escapeHtml(country || "Not specified")} (${escapeHtml(locale.toUpperCase())})</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666B7A;vertical-align:top;"><strong>Submitted</strong></td>
              <td style="padding:8px 0;color:#666B7A;">${escapeHtml(submittedAt)}</td>
            </tr>
          </table>

          <div style="margin-top:20px;padding:18px 20px;background:#FAFAFA;border:1px solid #E5E5E5;border-radius:12px;">
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.8px;text-transform:uppercase;color:#666B7A;font-weight:700;">Message</p>
            <p style="margin:0;font-size:15px;line-height:24px;color:#111319;">${nl2brEscaped(message)}</p>
          </div>

          <p style="margin:20px 0 0;font-size:12px;color:#666B7A;">Hit <strong>Reply</strong> in your inbox to respond directly to ${escapeHtml(fullName)} (${escapeHtml(email)}).</p>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  const supportText = [
    `Quick Collect Help Center — New Support Message`,
    `Ticket ID: ${ticketId}`,
    `Customer: ${fullName}`,
    `Email: ${email}`,
    `Topic: ${topicLabel}`,
    transferRef ? `Transfer Reference: ${transferRef}` : null,
    `Region / Locale: ${country || "Not specified"} (${locale.toUpperCase()})`,
    `Submitted: ${submittedAt}`,
    ``,
    `Message:`,
    message,
  ]
    .filter(Boolean)
    .join("\n");

  const supportResult = await deliverBrevoEmail(apiKey, smtpLogin, {
    senderEmail,
    senderName,
    toEmail: supportToEmail,
    toName: "Quick Collect Support",
    replyToEmail: email,
    replyToName: fullName,
    subject: `[${ticketId}] ${topicLabel} — ${fullName}`,
    html: supportHtml,
    text: supportText,
    tags: ["help-center", topicId],
  });

  if (!supportResult.ok) {
    console.error(
      `[/api/support] Brevo support notification failed (${supportResult.status}):`,
      supportResult.detail,
    );
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not deliver your message right now. Please try again or email support@quickcollects.com directly.",
      },
      { status: 502 },
    );
  }

  // 2. Customer auto-reply confirmation email
  const autoReplyHtml = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111319;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E5E5E5;">
      <tr>
        <td style="background:#111319;padding:26px 28px;">
          <p style="margin:0;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#FC4E04;font-weight:700;">Quick Collect Support</p>
          <h1 style="margin:8px 0 0;font-size:22px;line-height:28px;color:#FFFFFF;font-weight:800;">We received your message.</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <p style="margin:0 0 14px;font-size:15px;line-height:23px;color:#111319;">Hi ${escapeHtml(firstName)},</p>
          <p style="margin:0 0 20px;font-size:15px;line-height:23px;color:#404452;">Thanks for reaching out to Quick Collect. Our 24/7 support team has received your message and will get back to you as soon as possible.</p>

          <div style="padding:16px 20px;background:#FAFAFA;border:1px solid #E5E5E5;border-radius:12px;margin-bottom:20px;">
            <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.8px;text-transform:uppercase;color:#666B7A;font-weight:700;">Ticket Reference</p>
            <p style="margin:0;font-size:18px;font-weight:800;color:#D43B00;">${escapeHtml(ticketId)}</p>
            <p style="margin:10px 0 0;font-size:13px;color:#525252;"><strong>Topic:</strong> ${escapeHtml(topicLabel)}${
              transferRef
                ? `<br /><strong>Transfer Ref:</strong> ${escapeHtml(transferRef)}`
                : ""
            }</p>
          </div>

          <p style="margin:0 0 10px;font-size:14px;line-height:22px;color:#404452;">Need urgent help right away? You can also reach our team 24/7:</p>
          <ul style="margin:0 0 22px;padding-left:18px;font-size:14px;line-height:22px;color:#111319;">
            <li><strong>Toll-Free Hotline:</strong> +1 (800) 902-7554</li>
            <li><strong>WhatsApp Support:</strong> <a href="https://api.whatsapp.com/send?phone=14168178648" style="color:#D43B00;text-decoration:none;font-weight:600;">+1 (416) 817-8648</a></li>
            <li><strong>Email:</strong> <a href="mailto:support@quickcollects.com" style="color:#D43B00;text-decoration:none;font-weight:600;">support@quickcollects.com</a></li>
          </ul>

          <p style="margin:0;font-size:12px;line-height:18px;color:#737373;border-top:1px solid #EFEFEF;padding-top:16px;">
            Quick Collect · FINTRAC Registered MSB (M20573040) · Bank of Canada Registered PSP<br />
            3080 Yonge Street, Suite 6060, Toronto, Ontario, M4N 3N1, Canada
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  const autoReplyText = [
    `Hi ${firstName},`,
    ``,
    `Thanks for reaching out to Quick Collect. Our 24/7 support team has received your message and will reply as soon as possible.`,
    ``,
    `Ticket Reference: ${ticketId}`,
    `Topic: ${topicLabel}`,
    transferRef ? `Transfer Reference: ${transferRef}` : null,
    ``,
    `Need urgent help right away?`,
    `- Toll-Free Hotline: +1 (800) 902-7554`,
    `- WhatsApp Support: https://api.whatsapp.com/send?phone=14168178648`,
    `- Email: support@quickcollects.com`,
    ``,
    `Quick Collect · FINTRAC Registered MSB (M20573040)`,
  ]
    .filter(Boolean)
    .join("\n");

  const autoReplyResult = await deliverBrevoEmail(apiKey, smtpLogin, {
    senderEmail,
    senderName,
    toEmail: email,
    toName: fullName,
    replyToEmail: supportToEmail,
    replyToName: "Quick Collect Support",
    subject: `We received your message [${ticketId}] — Quick Collect Support`,
    html: autoReplyHtml,
    text: autoReplyText,
    tags: ["help-center-autoreply"],
  });

  if (!autoReplyResult.ok) {
    console.warn(
      `[/api/support] Customer auto-reply failed (${autoReplyResult.status}):`,
      autoReplyResult.detail,
    );
  }

  return NextResponse.json({
    ok: true,
    ticketId,
    autoReplySent: autoReplyResult.ok,
  });
}
