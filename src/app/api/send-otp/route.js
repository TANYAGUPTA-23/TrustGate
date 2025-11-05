import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";

export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    // Check existing user
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });

    // Generate OTP and expiry
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    if (user) {
      // Persist OTP on existing user
      await prisma.user.update({
        where: { email },
        data: { otp, otpExpires, emailVerified: false },
      });
    } else {
      // Store OTP for new (unregistered) emails
      await prisma.emailVerification.upsert({
        where: { email },
        update: { otp, otpExpires, verified: false, createdAt: new Date() },
        create: { email, otp, otpExpires },
      });
    }

    // Send email and surface failures to client
    try {
      await sendEmail(
        email,
        "Your Verification OTP",
        `<p>Your OTP is <b>${otp}</b>. It expires in 10 minutes.</p>`
      );
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
      return Response.json(
        { error: "Failed to send email" },
        { status: 502 }
      );
    }

    return Response.json({ success: true, message: "OTP sent to email" }, { status: 200 });
  } catch (error) {
    console.error("send-otp error:", error);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
