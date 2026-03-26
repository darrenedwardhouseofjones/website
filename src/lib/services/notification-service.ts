import { sendEmail, generateWelcomeEmail, generatePaymentConfirmationEmail, generateAdminNotificationEmail, generateHardshipStatusEmail } from "@/lib/email/service";

interface RegistrationData {
  id: string;
  orderNumber: string;
  package: { name: string };
  members: Array<{
    ambassadorId: string;
    firstName: string;
    lastName: string;
    email: string;
  }>;
  totalAmount: number;
  currency: string;
  payItForwardQty: number;
}

interface HardshipData {
  id: string;
  applicationNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  reason: string;
}

export class NotificationService {
  /**
   * Send welcome email to new Peace Ambassador
   */
  static async sendWelcomeEmail(registration: RegistrationData) {
    const results = [];

    for (const member of registration.members) {
      const email = generateWelcomeEmail({
        firstName: member.firstName,
        lastName: member.lastName,
        ambassadorId: member.ambassadorId,
        package: registration.package.name,
      });

      const result = await sendEmail({
        to: member.email,
        subject: email.subject,
        html: email.html,
      });

      results.push({ email: member.email, ...result });
    }

    return results;
  }

  /**
   * Send payment confirmation email
   */
  static async sendPaymentConfirmation(registration: RegistrationData) {
    const primaryMember = registration.members[0];
    if (!primaryMember) return { success: false, error: "No members" };

    const email = generatePaymentConfirmationEmail({
      firstName: primaryMember.firstName,
      lastName: primaryMember.lastName,
      orderNumber: registration.orderNumber,
      amount: registration.totalAmount,
      currency: registration.currency,
      package: registration.package.name,
      payItForward: registration.payItForwardQty > 0 ? registration.payItForwardQty : undefined,
    });

    return sendEmail({
      to: primaryMember.email,
      subject: email.subject,
      html: email.html,
    });
  }

  /**
   * Send admin notification for new registration
   */
  static async notifyAdminNewRegistration(registration: RegistrationData) {
    const email = generateAdminNotificationEmail({
      type: "registration",
      data: {
        orderNumber: registration.orderNumber,
        package: registration.package.name,
        memberCount: registration.members.length,
        totalAmount: `${registration.currency} ${(registration.totalAmount / 100).toFixed(2)}`,
        payItForwardQty: registration.payItForwardQty,
        contactEmail: registration.members[0]?.email,
      },
    });

    const adminEmail = process.env.ADMIN_EMAIL || "admin@newworldalliances.org";

    return sendEmail({
      to: adminEmail,
      subject: email.subject,
      html: email.html,
    });
  }

  /**
   * Send admin notification for new hardship application
   */
  static async notifyAdminNewHardship(application: HardshipData) {
    const email = generateAdminNotificationEmail({
      type: "hardship",
      data: {
        applicationNumber: application.applicationNumber,
        name: `${application.firstName} ${application.lastName}`,
        email: application.email,
        reason: application.reason.substring(0, 200) + (application.reason.length > 200 ? "..." : ""),
      },
    });

    const adminEmail = process.env.ADMIN_EMAIL || "admin@newworldalliances.org";

    return sendEmail({
      to: adminEmail,
      subject: email.subject,
      html: email.html,
    });
  }

  /**
   * Send hardship status update to applicant
   */
  static async sendHardshipStatusUpdate(params: {
    firstName: string;
    lastName: string;
    email: string;
    status: "approved" | "declined";
    notes?: string;
  }) {
    const email = generateHardshipStatusEmail(params);

    return sendEmail({
      to: params.email,
      subject: email.subject,
      html: email.html,
    });
  }
}
