import nodemailer from 'nodemailer';

let transporter = null;
let warned = false;

function mailConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT) || 465;
  return {
    transport: {
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    },
    from: MAIL_FROM || `"Royalchy Couture" <${SMTP_USER}>`,
  };
}

export function mailEnabled() {
  return mailConfig() !== null;
}

function getTransporter() {
  const config = mailConfig();
  if (!config) {
    if (!warned) {
      warned = true;
      console.log('Email disabled: set SMTP_HOST / SMTP_USER / SMTP_PASS in server/.env to send mail.');
    }
    return null;
  }
  if (!transporter) transporter = nodemailer.createTransport(config.transport);
  return { transporter, from: config.from };
}

function welcomeHtml(name, shopUrl) {
  const first = (name || 'Beautiful').split(' ')[0];
  return `
  <div style="background:#0e0d0a;padding:32px 16px;font-family:Georgia,serif;">
    <div style="max-width:520px;margin:0 auto;background:#161310;border:1px solid rgba(201,162,75,0.35);border-radius:16px;padding:36px 32px;text-align:center;">
      <div style="width:56px;height:56px;border-radius:50%;border:1px solid #c9a24b;display:inline-block;line-height:56px;font-size:26px;color:#c9a24b;">R</div>
      <p style="color:#c9a24b;font-size:11px;letter-spacing:3px;text-transform:uppercase;margin:18px 0 6px;">Royalchy Couture</p>
      <h1 style="color:#f6f1e6;font-weight:500;margin:0 0 12px;">Welcome to the house, ${first}.</h1>
      <p style="color:#a89e8c;font-size:15px;line-height:1.7;">Your account is ready. Shop timeless pieces, track your orders live, and save your measurements for a perfect bespoke fit.</p>
      <a href="${shopUrl}/shop" style="display:inline-block;margin:20px 0 8px;padding:14px 34px;border-radius:999px;background:linear-gradient(135deg,#dcb95e,#c9a24b 55%,#a8812f);color:#171204;text-decoration:none;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-family:Arial,sans-serif;">Shop the collection</a>
      <p style="color:#6f6656;font-size:12px;margin-top:18px;">The world is your runway.<br/>— myTailorstyled by Royalchy</p>
    </div>
  </div>`;
}

function hintFor(err) {
  const msg = `${err.code || ''} ${err.message || ''}`.toLowerCase();
  if (err.code === 'EAUTH' || msg.includes('username and password not accepted')) {
    return 'Hint: Gmail needs an App Password (Google Account → Security → 2-Step Verification → App passwords), not your real password. Paste it with no spaces.';
  }
  if (msg.includes('econnrefused') || msg.includes('etimedout') || msg.includes('edns')) {
    return 'Hint: the SMTP host/port is unreachable — check SMTP_HOST/SMTP_PORT and your network/firewall.';
  }
  if (msg.includes('self signed') || msg.includes('certificate')) {
    return 'Hint: TLS was rejected — for Gmail use port 465 (secure).';
  }
  return '';
}

/**
 * Sends the welcome email after registration. Never throws — email must
 * never break signup, so failures are logged and swallowed.
 */
export async function sendWelcomeEmail({ to, name }) {
  try {
    const mail = getTransporter();
    if (!mail) return { sent: false, reason: 'disabled' };
    const shopUrl = (process.env.CLIENT_URL || 'http://localhost:5000').split(',')[0];
    await mail.transporter.sendMail({
      from: mail.from,
      to,
      subject: `Welcome to Royalchy Couture, ${(name || '').split(' ')[0] || 'Beautiful'} ✦`,
      text: `Welcome to Royalchy Couture! Your account is ready — shop the collection at ${shopUrl}/shop`,
      html: welcomeHtml(name, shopUrl),
    });
    console.log(`Welcome email sent to ${to}`);
    return { sent: true };
  } catch (err) {
    const hint = hintFor(err);
    console.error(`Welcome email to ${to} failed: ${err.message}${hint ? `\n${hint}` : ''}`);
    return { sent: false, reason: err.message };
  }
}
