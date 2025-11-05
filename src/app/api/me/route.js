import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return Response.json({ error: "Invalid authorization header" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return Response.json({ error: "No token provided" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return Response.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    const userId = decoded.userId || decoded.sub || decoded.id;
    if (!userId) {
      return Response.json({ error: "Invalid token: missing user ID" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        phone: true,
        emailVerified: true,
        otp: true,
        otpExpires: true,
        createdAt: true,
        // ✅ Removed updatedAt
        profile: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // ✅ Return raw user object directly
    return Response.json(user, { status: 200 });

  } catch (error) {
    console.error("/api/me error:", error);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
