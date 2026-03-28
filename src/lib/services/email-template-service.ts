import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email/service";

/**
 * Render a template from the database, replacing {{variables}} with values
 */
export async function renderTemplate(
  slug: string,
  variables: Record<string, string>
): Promise<{ subject: string; html: string } | null> {
  const template = await prisma.email_templates.findUnique({
    where: { slug, isActive: true },
  });

  if (!template) return null;

  let html = template.bodyHtml;
  let subject = template.subject;

  // Replace all {{variable}} placeholders
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
    html = html.replace(regex, value);
    subject = subject.replace(regex, value);
  }

  return { subject, html };
}

/**
 * Send an email using a DB-stored template
 */
export async function sendTemplatedEmail(
  slug: string,
  to: string,
  variables: Record<string, string>
): Promise<{ success: boolean; error?: unknown }> {
  const rendered = await renderTemplate(slug, variables);

  if (!rendered) {
    console.warn(`Email template "${slug}" not found or inactive`);
    return { success: false, error: "Template not found" };
  }

  return sendEmail({
    to,
    subject: rendered.subject,
    html: rendered.html,
  });
}
