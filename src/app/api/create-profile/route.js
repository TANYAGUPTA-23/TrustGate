import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    // Get and verify token
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith('Bearer ')) {
      return Response.json({ error: "Invalid authorization header" }, { status: 401 });
    }
    
    const token = authHeader.split(' ')[1];
    if (!token) {
      return Response.json({ error: "No token provided" }, { status: 401 });
    }

    // Parse request body
    let body;
    try {
      body = await req.json();
    } catch (error) {
      console.error("Error in create-profile:", error);
      return Response.json(
        { 
          error: error.message || "Internal server error",
          details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        },
        { status: 500 }
      );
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
    } = body || {};

    // Verify token and get user ID
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      console.error("JWT verification error:", error);
      return Response.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    // Get user ID from token (support both userId and id for backward compatibility)
    const userId = decoded.userId || decoded.sub || decoded.id;
    if (!userId) {
      console.error("No user ID in token:", decoded);
      return Response.json({ error: "Invalid token: missing user ID" }, { status: 401 });
    }

    // Prepare profile data
    const profileData = {
      firstName: firstName || null,
      lastName: lastName || null,
      email: email || null,
      dob: dob ? new Date(dob) : null,
      address: address || null,
      location: location || null,
      companyName: companyName || null,
      companyDetails: companyDetails || null,
      profession: profession || null,
      education: education || null,
      skills: skills || null,
      hobbies: hobbies || null,
      website: website || null,
      bio: bio || null,
    };

    // Check if profile exists
    const existingProfile = await prisma.profile.findUnique({
      where: { userId }
    });

    let profile;
    if (existingProfile) {
      // Update existing profile
      profile = await prisma.profile.update({
        where: { userId },
        data: profileData
      });
    } else {
      // Create new profile
      profile = await prisma.profile.create({
        data: {
          ...profileData,
          user: { connect: { id: userId } }
        }
      });
    }

    return Response.json({
      success: true,
      data: profile,
      message: existingProfile ? "Profile updated successfully" : "Profile created successfully"
    });
  } catch (err) {
    console.error("/api/create-profile error:", err);
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return Response.json({ error: "Invalid or expired token" }, { status: 401 });
    }
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
