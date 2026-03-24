import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const { name, email, phone, subject, message } = data;

    if (!name || !email || !subject || !message) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Save to database
    const submission = await prisma.contactSubmission.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject,
        message,
        status: "new",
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
