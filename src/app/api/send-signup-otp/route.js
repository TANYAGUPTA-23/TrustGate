import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";

export async function POST(req) {
  try {
    // Validate request body
    let body;
    try {
      body = await req.json();
      if (!body || !body.email) {
        return Response.json(
          { error: "Email is required" }, 
          { status: 400 }
        );
      }
    } catch (error) {
      return Response.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { email } = body;

    try {
      // Check if user exists
      const user = await prisma.user.findUnique({ 
        where: { email },
        select: { id: true }
      });
      const isExistingUser = !!user;

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      if (isExistingUser) {
        // Update existing user with new OTP
        await prisma.user.update({
          where: { email },
          data: { 
            otp, 
            otpExpires,
            emailVerified: false // Reset verification status when requesting new OTP
          }
        });
      } else {
        // For new users, store in EmailVerification
        await prisma.emailVerification.upsert({
          where: { email },
          update: { 
            otp, 
            otpExpires, 
            verified: false,
            createdAt: new Date() // Update timestamp
          },
          create: { 
            email, 
            otp, 
            otpExpires 
          },
        });
      }

      // Send OTP email and surface failures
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

      return Response.json({ 
        success: true,
        message: "OTP sent to email",
        isExistingUser
      });

    } catch (dbError) {
      console.error("Database error in send-signup-otp:", dbError);
      return Response.json(
        { 
          error: "Failed to process OTP request",
          details: process.env.NODE_ENV === 'development' ? dbError.message : undefined
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("Unexpected error in send-signup-otp:", error);
    return Response.json(
      { 
        error: "An unexpected error occurred",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}