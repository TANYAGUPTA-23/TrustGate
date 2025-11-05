// /src/app/api/send-signup-otp/route.js
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendOtpToEmail } from "@/lib/mailer"; // your email OTP function

export async function POST(req) {
  const { email } = await req.json();

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
    // Save OTP temporarily in DB or cache (e.g., Redis)
    await prisma.otp.upsert({
      where: { email },
      update: { code: otp, createdAt: new Date() },
      create: { email, code: otp },
    });

    // Send email
    await sendOtpToEmail(email, otp);

    return NextResponse.json({
      registered: Boolean(user),
      message: "OTP sent successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
