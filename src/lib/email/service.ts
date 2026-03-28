import { Resend } from "resend";

// Lazy initialization of Resend client
let resend: Resend | null = null;

function getResendClient(): Resend | null {
  if (!resend && process.env.RESEND_API_KEY) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  return resend;
}

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

const DEFAULT_FROM = process.env.EMAIL_FROM || "New World Alliances <noreply@newworldalliances.org>";

export async function sendEmail({ to, subject, html, from = DEFAULT_FROM }: EmailOptions) {
  const client = getResendClient();

  if (!client) {
    console.warn("Resend API key not configured - email not sent");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const { data, error } = await client.emails.send({
      from,
      to,
      subject,
      html,
    });

    if (error) {
      console.error("Email send error:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email send exception:", error);
    return { success: false, error };
  }
}

// Email templates
export function generateWelcomeEmail(params: {
  firstName: string;
  lastName: string;
  ambassadorId: string;
  package: string;
  peaceAmbassadorNumber?: string;
}) {
  const { firstName, lastName, ambassadorId, package: pkg, peaceAmbassadorNumber } = params;

  // Use PA number if available, otherwise fall back to ambassador ID
  const displayId = peaceAmbassadorNumber || ambassadorId;
  const idLabel = peaceAmbassadorNumber ? "Your Peace Ambassador Number:" : "Your Ambassador ID:";

  return {
    subject: "Welcome to New World Alliances - Peace Ambassador",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome Peace Ambassador</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #14B8A7, #0D9485); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">🕊️ Welcome, Peace Ambassador</h1>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Dear ${firstName} ${lastName},</p>

            <p>Welcome to <strong>New World Alliances</strong>! Your Peace Ambassador registration has been confirmed.</p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #14B8A7;">
              <p style="margin: 0;"><strong>${idLabel}</strong></p>
              <p style="font-size: 24px; color: #14B8A7; margin: 10px 0;">${displayId}</p>
              ${peaceAmbassadorNumber ? `<p style="margin: 0; color: #666; font-size: 12px;">Reference ID: ${ambassadorId}</p>` : ''}
              <p style="margin: 10px 0 0 0; color: #666;">Package: ${pkg}</p>
            </div>

            <h3 style="color: #14B8A7;">What's Next?</h3>
            <ul>
              <li>Access our <a href="https://newworldalliances.org/resources" style="color: #14B8A7;">Resources</a> section</li>
              <li>Connect with our global community</li>
              <li>Explore humanitarian <a href="https://newworldalliances.org/projects" style="color: #14B8A7;">Projects</a></li>
              ${peaceAmbassadorNumber ? `<li>Access the <a href="https://portal.nwaalliance.org" style="color: #14B8A7;">Ambassador Portal</a> with your PA number</li>` : ''}
            </ul>

            <p>Thank you for joining our mission to promote peace, sovereignty, and global cooperation.</p>

            <p style="margin-top: 30px;">
              With gratitude,<br>
              <strong>The New World Alliances Team</strong>
            </p>
          </div>

          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>New World Alliances Foundation</p>
            <p>Guardians of Humanity's Agency in an Emergent World</p>
          </div>
        </body>
      </html>
    `,
  };
}

export function generatePaymentConfirmationEmail(params: {
  firstName: string;
  lastName: string;
  orderNumber: string;
  amount: number;
  currency: string;
  package: string;
  payItForward?: number;
}) {
  const { firstName, lastName, orderNumber, amount, currency, package: pkg, payItForward } = params;

  return {
    subject: `Payment Confirmed - Order ${orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Payment Confirmation</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #14B8A7, #0D9485); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">✅ Payment Confirmed</h1>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Dear ${firstName} ${lastName},</p>

            <p>Thank you for your payment. Your registration is now complete!</p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>Order Number:</strong></td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${orderNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>Package:</strong></td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${pkg}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>Amount:</strong></td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${currency} ${(amount / 100).toFixed(2)}</td>
                </tr>
                ${payItForward ? `
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>Pay It Forward:</strong></td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right; color: #EC4899;">+${payItForward} spot${payItForward > 1 ? 's' : ''} for those in need</td>
                </tr>
                ` : ''}
              </table>
            </div>

            ${payItForward ? `
            <div style="background: #FDF2F8; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #EC4899;">
              <p style="margin: 0; color: #9D174D;">💝 Thank you for paying it forward! Your generosity will help ${payItForward} person${payItForward > 1 ? 's' : ''} in hardship become Peace Ambassadors.</p>
            </div>
            ` : ''}

            <p>A detailed welcome email will follow shortly with your Ambassador ID.</p>

            <p style="margin-top: 30px;">
              With gratitude,<br>
              <strong>The New World Alliances Team</strong>
            </p>
          </div>
        </body>
      </html>
    `,
  };
}

export function generateAdminNotificationEmail(params: {
  type: "registration" | "hardship" | "payment";
  data: Record<string, unknown>;
}) {
  const { type, data } = params;

  const titles = {
    registration: "🆕 New Peace Ambassador Registration",
    hardship: "📋 New Hardship Application",
    payment: "💰 Payment Received",
  };

  return {
    subject: titles[type],
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #1F2937; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">${titles[type]}</h1>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <pre style="background: white; padding: 15px; border-radius: 8px; overflow-x: auto;">${JSON.stringify(data, null, 2)}</pre>

            <p style="margin-top: 20px;">
              <a href="https://newworldalliances.org/admin/ambassadors" style="background: #14B8A7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View in Dashboard
              </a>
            </p>
          </div>
        </body>
      </html>
    `,
  };
}

export function generateHardshipStatusEmail(params: {
  firstName: string;
  lastName: string;
  status: "approved" | "declined";
  notes?: string;
}) {
  const { firstName, lastName, status, notes } = params;

  const isApproved = status === "approved";

  return {
    subject: isApproved
      ? "Update on Your Peace Ambassador Application"
      : "Update on Your Peace Ambassador Application",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #6B7280; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">Application Update</h1>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Dear ${firstName} ${lastName},</p>

            <p>Thank you for your interest in becoming a Peace Ambassador.</p>
            <p>After careful review, we are unable to approve your hardship application at this time.</p>
            <p>We encourage you to apply again in the future or explore our standard registration options.</p>

            ${notes ? `
              <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #6B7280;">
                <p style="margin: 0;"><strong>Notes:</strong></p>
                <p style="margin: 10px 0 0 0;">${notes}</p>
              </div>
            ` : ''}

            <p style="margin-top: 30px;">
              Thank you for your understanding.<br>
              <strong>The New World Alliances Team</strong>
            </p>
          </div>
        </body>
      </html>
    `,
  };
}

export function generateHardshipApprovedEmail(params: {
  firstName: string;
  lastName: string;
  magicLink: string;
  promoCode: string;
  expiryDate: string;
}) {
  const { firstName, lastName, magicLink, promoCode, expiryDate } = params;

  return {
    subject: "Your Peace Ambassador Application is Approved!",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #14B8A7, #0D9485); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">Congratulations!</h1>
          </div>

          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Dear ${firstName} ${lastName},</p>

            <p>We are delighted to inform you that your hardship application for the Peace Ambassador program has been <strong>approved</strong>!</p>

            <p>To complete your registration, please follow these steps:</p>

            <ol>
              <li>Click the link below to access your registration form</li>
              <li>Upload your photo (required) and enter your phone number (optional)</li>
              <li>Accept the Terms & Conditions</li>
              <li>On the payment screen, enter your promo code</li>
              <li>Click "Pay Now" to complete your registration</li>
            </ol>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${magicLink}" style="background: #14B8A7; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-size: 16px; display: inline-block;">
                Complete Your Registration
              </a>
            </div>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px dashed #14B8A7;">
              <p style="margin: 0; text-align: center; color: #666;">Your Promo Code:</p>
              <p style="margin: 10px 0 0 0; text-align: center; font-size: 24px; color: #14B8A7; font-weight: bold; letter-spacing: 2px;">${promoCode}</p>
              <p style="margin: 5px 0 0 0; text-align: center; color: #999; font-size: 12px;">Enter this code on the payment screen</p>
            </div>

            <div style="background: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #F59E0B;">
              <p style="margin: 0; color: #92400E;"><strong>Note:</strong> This link expires on ${expiryDate}. Please complete your registration before then.</p>
            </div>

            <p style="margin-top: 30px;">
              Welcome to our community!<br>
              <strong>The New World Alliances Team</strong>
            </p>
          </div>
        </body>
      </html>
    `,
  };
}
