import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

// Common function to verify token and get user ID
async function verifyToken(req) {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return { error: "Invalid authorization header", status: 401 };
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return { error: "No token provided", status: 401 };
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId || decoded.sub || decoded.id;
    if (!userId) {
      return { error: "Invalid token: missing user ID", status: 401 };
    }
    return { userId };
  } catch (error) {
    return { error: "Invalid or expired token", status: 401 };
  }
}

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

    // Find existing profile and include user data
    let profile = await prisma.profile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Create a profile if one doesn't exist
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId,
          email: null,
        },
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });
    }

    return Response.json(profile, { status: 200 });
  } catch (error) {
    console.error("/api/profile GET error:", error);
    return Response.json(
      {
        error: "Internal server error",
        ...(process.env.NODE_ENV === "development" && { details: error.message }),
      },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  try {
    // Verify token and get user ID
    const { userId, error, status } = await verifyToken(req);
    if (error) {
      return Response.json({ error }, { status });
    }

    // Parse request body
    let body;
    try {
      body = await req.json();
    } catch (error) {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const {
      firstName,
      lastName,
      email,
      dob,
      address,
      location,
      companyName,
      companyDetails,
      profession,
      education,
      skills,
      hobbies,
      website,
      bio,
    } = body;

    // Update or create profile
    const profile = await prisma.profile.upsert({
      where: { userId },
      update: {
        firstName,
        lastName,
        email,
        dob: dob ? new Date(dob) : null,
        address,
        location,
        companyName,
        companyDetails,
        profession,
        education,
        skills,
        hobbies,
        website,
        bio,
      },
      create: {
        userId,
        firstName,
        lastName,
        email,
        dob: dob ? new Date(dob) : null,
        address,
        location,
        companyName,
        companyDetails,
        profession,
        education,
        skills,
        hobbies,
        website,
        bio,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return Response.json(profile, { status: 200 });
  } catch (error) {
    console.error("/api/profile PUT error:", error);
    return Response.json(
      {
        error: "Internal server error",
        ...(process.env.NODE_ENV === "development" && { details: error.message }),
      },
      { status: 500 }
    );
  }
}
