import { prisma } from "@/lib/prisma";
import { validateBody } from "@/lib/validations";
import { contactFormSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  try {
    // Validate request body with Zod
    const validation = await validateBody(request, contactFormSchema);

    if ('error' in validation) {
      return validation.error;
    }

    const { name, email, phone, subject, message } = validation.data;

    // Save to database (data is already sanitized by Zod schema)
    const submission = await prisma.contactSubmission.create({
      data: {
        id: crypto.randomUUID(),
        name,
        email,
        subject,
        message,
        status: "new",
        updatedAt: new Date(),
      },
    });

    return Response.json({ success: true, id: submission.id });
  } catch (error) {
    console.error("Contact form error:", error);
    return Response.json(
      { error: "Failed to submit contact form" },
      { status: 500 }
    );
  }
}
