import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ─── Email Templates ──────────────────────────────────────────────────────────

function buildOTPEmailHTML(otp: string, purpose: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lexora Verification Code</title>
</head>
<body style="margin:0;padding:0;background:#f8f9fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fb;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#2563eb,#4f46e5);padding:32px 40px;text-align:center;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
                <tr>
                  <td style="background:rgba(255,255,255,0.15);border-radius:12px;padding:10px 14px;display:inline-block;">
                    <span style="font-size:20px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">⚖ Lexora</span>
                  </td>
                </tr>
              </table>
              <p style="color:rgba(255,255,255,0.75);font-size:12px;letter-spacing:0.2em;text-transform:uppercase;margin:12px 0 0;">Legal Copilot</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <h1 style="font-size:22px;font-weight:800;color:#0f172a;margin:0 0 8px;">Your verification code</h1>
              <p style="font-size:14px;color:#64748b;margin:0 0 32px;line-height:1.6;">
                ${purpose}. Use the code below — it expires in <strong>10 minutes</strong>.
              </p>
              <!-- OTP Box -->
              <div style="background:#f0f7ff;border:2px solid #bfdbfe;border-radius:12px;padding:24px;text-align:center;margin-bottom:32px;">
                <span style="font-size:40px;font-weight:900;letter-spacing:12px;color:#1d4ed8;font-family:'Courier New',monospace;">${otp}</span>
              </div>
              <p style="font-size:12px;color:#94a3b8;text-align:center;margin:0;line-height:1.6;">
                Never share this code with anyone.<br/>
                If you didn't request this, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 40px;text-align:center;">
              <p style="font-size:11px;color:#94a3b8;margin:0;">
                © ${new Date().getFullYear()} Lexora AI — Legal Copilot. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildPasswordResetHTML(resetLink: string, name?: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset your Lexora password</title>
</head>
<body style="margin:0;padding:0;background:#f8f9fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fb;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg,#2563eb,#4f46e5);padding:32px 40px;text-align:center;">
              <span style="font-size:20px;font-weight:900;color:#ffffff;">⚖ Lexora</span>
              <p style="color:rgba(255,255,255,0.75);font-size:12px;letter-spacing:0.2em;text-transform:uppercase;margin:12px 0 0;">Legal Copilot</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h1 style="font-size:22px;font-weight:800;color:#0f172a;margin:0 0 8px;">Reset your password</h1>
              <p style="font-size:14px;color:#64748b;margin:0 0 24px;line-height:1.6;">
                Hi${name ? ` ${name}` : ""},<br/>
                We received a request to reset the password for your Lexora account.
                Click the button below to set a new password.
              </p>
              <div style="text-align:center;margin-bottom:32px;">
                <a href="${resetLink}" style="display:inline-block;background:#2563eb;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:14px 32px;border-radius:10px;">
                  Reset Password →
                </a>
              </div>
              <p style="font-size:12px;color:#94a3b8;line-height:1.6;margin:0 0 8px;">
                This link expires in <strong>1 hour</strong>. If you didn't request this, ignore this email — your account is safe.
              </p>
              <p style="font-size:11px;color:#cbd5e1;word-break:break-all;">Or copy this link: ${resetLink}</p>
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 40px;text-align:center;">
              <p style="font-size:11px;color:#94a3b8;margin:0;">
                © ${new Date().getFullYear()} Lexora AI — Legal Copilot. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Send Functions ───────────────────────────────────────────────────────────

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[EMAIL MOCK] To: ${to} | Subject: ${subject}`);
    return;
  }
  await transporter.sendMail({
    from: `"Lexora Security" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
}

export async function sendOTPEmail(to: string, otp: string, purpose = "Enter this code to verify your identity"): Promise<void> {
  const html = buildOTPEmailHTML(otp, purpose);
  await sendEmail(to, `${otp} is your Lexora verification code`, html);
}

export async function sendPasswordResetEmail(to: string, resetLink: string, name?: string): Promise<void> {
  const html = buildPasswordResetHTML(resetLink, name);
  await sendEmail(to, "Reset your Lexora password", html);
}
