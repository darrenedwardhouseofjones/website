import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const templates = [
  {
    slug: "hardship-approved",
    name: "Hardship Approved Email",
    subject: "Your Peace Ambassador Application is Approved!",
    bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#14B8A7;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1>Congratulations!</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
    <p>Dear {{firstName}},</p>
    <p>Your application for a Peace Ambassador hardship grant has been <strong>approved</strong>!</p>
    <div style="background:#f0fdfa;padding:16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0 0 8px;font-weight:bold;">Your Promo Code:</p>
      <p style="font-size:24px;font-weight:bold;color:#14B8A7;margin:0;font-family:monospace;">{{promoCode}}</p>
    </div>
    <p><strong>Next Steps:</strong></p>
    <ol>
      <li>Click the link below to complete your registration</li>
      <li>Upload your photo</li>
      <li>Enter your promo code at checkout</li>
      <li>Your balance will be $0.00</li>
    </ol>
    <a href="{{magicLink}}" style="display:inline-block;background:#14B8A7;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;margin:12px 0;">Complete Your Registration</a>
    <p style="color:#6b7280;font-size:14px;">This link expires on {{expiryDate}}.</p>
  </div>
</div>`,
    variables: JSON.stringify(["firstName", "lastName", "magicLink", "promoCode", "expiryDate"]),
  },
  {
    slug: "hardship-declined",
    name: "Hardship Declined Email",
    subject: "Update on Your Peace Ambassador Application",
    bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#6b7280;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1>Application Update</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
    <p>Dear {{firstName}},</p>
    <p>Thank you for your interest in becoming a Peace Ambassador. After careful review, we are unable to approve your hardship application at this time.</p>
    <p>If you believe this was in error, please contact us.</p>
  </div>
</div>`,
    variables: JSON.stringify(["firstName", "lastName", "declinedReason"]),
  },
  {
    slug: "welcome-ambassador",
    name: "Welcome Ambassador Email",
    subject: "Welcome to New World Alliances - Peace Ambassador",
    bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#14B8A7;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1>Welcome, Ambassador!</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
    <p>Dear {{firstName}},</p>
    <p>Welcome to the New World Alliances Peace Ambassador community!</p>
    <div style="background:#f0fdfa;padding:16px;border-radius:8px;margin:16px 0;">
      <p style="margin:0 0 8px;font-weight:bold;">Your Ambassador ID:</p>
      <p style="font-size:20px;font-weight:bold;color:#14B8A7;margin:0;font-family:monospace;">{{ambassadorId}}</p>
    </div>
    <p>You are now part of a global community working towards peace and cooperation.</p>
  </div>
</div>`,
    variables: JSON.stringify(["firstName", "lastName", "ambassadorId", "peaceAmbassadorNumber", "packageName"]),
  },
  {
    slug: "payment-confirmation",
    name: "Payment Confirmation Email",
    subject: "Payment Confirmed - Order {{orderNumber}}",
    bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#14B8A7;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1>Payment Confirmed</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
    <p>Dear {{firstName}},</p>
    <p>Your payment has been confirmed. Thank you for joining as a Peace Ambassador!</p>
    <div style="background:#f9fafb;padding:16px;border-radius:8px;margin:16px 0;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#6b7280;">Order Number</td><td style="padding:8px 0;font-weight:bold;text-align:right;">{{orderNumber}}</td></tr>
        <tr><td style="padding:8px 0;color:#6b7280;">Package</td><td style="padding:8px 0;text-align:right;">{{packageName}}</td></tr>
        <tr><td style="padding:8px 0;color:#6b7280;">Amount</td><td style="padding:8px 0;font-weight:bold;text-align:right;">{{amount}}</td></tr>
      </table>
    </div>
    <p>You will receive a welcome email with your Ambassador ID shortly.</p>
  </div>
</div>`,
    variables: JSON.stringify(["firstName", "lastName", "orderNumber", "amount", "packageName"]),
  },
];

async function main() {
  console.log("Seeding email templates...");
  for (const tpl of templates) {
    await prisma.email_templates.upsert({
      where: { slug: tpl.slug },
      update: {
        name: tpl.name,
        subject: tpl.subject,
        bodyHtml: tpl.bodyHtml,
        variables: tpl.variables,
      },
      create: {
        id: crypto.randomUUID(),
        slug: tpl.slug,
        name: tpl.name,
        subject: tpl.subject,
        bodyHtml: tpl.bodyHtml,
        variables: tpl.variables,
        isActive: true,
      },
    });
    console.log(`  ✓ ${tpl.slug}`);
  }
  console.log("Done!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
