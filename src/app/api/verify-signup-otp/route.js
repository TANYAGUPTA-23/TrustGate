// src/app/api/verify-signup-otp/route.js
import prisma from "@/lib/prisma";
import { sign } from "jsonwebtoken";

export async function POST(req) {
  try {
    const { email, otp } = await req.json();
    if (!email || !otp) {
      return Response.json(
        { error: "Email and OTP are required" },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      // Verify OTP for existing user
      if (user.otp !== otp || !user.otpExpires || new Date(user.otpExpires) < new Date()) {
        return Response.json(
          { error: "Invalid or expired OTP" },
          { status: 400 }
        );
      }

      // Generate JWT token
      const token = sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      // Clear OTP
      await prisma.user.update({
        where: { email },
        data: { otp: null, otpExpires: null }
      });

      return Response.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        },
        isExistingUser: true
      });
    }

    // Handle new user verification
    const verification = await prisma.emailVerification.findUnique({ 
      where: { email } 
    });

    if (!verification || 
        verification.otp !== otp || 
        !verification.otpExpires || 
        new Date(verification.otpExpires) < new Date() ||
        verification.verified) {
      return Response.json(
        { error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    // Mark as verified
    await prisma.emailVerification.update({
      where: { email },
      data: { verified: true }
    });

    return Response.json({
      success: true,
      isExistingUser: false
    });

  } catch (err) {
    console.error("verify-signup-otp error:", err);
    return Response.json(
      { error: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}