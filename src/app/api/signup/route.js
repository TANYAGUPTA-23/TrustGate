import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { writeFile } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

async function saveFile(file) {
  if (!file) return null;
  
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  
  // Generate a unique filename
  const filename = `${uuidv4()}-${file.name}`;
  const filepath = path.join(process.cwd(), 'public', 'uploads', filename);
  
  // Ensure the uploads directory exists
  const fs = require('fs');
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // Save the file
  await writeFile(filepath, buffer);
  
  // Return the public URL
  return `/uploads/${filename}`;
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    
    const email = formData.get("email");
    const name = formData.get("name");
    const phone = formData.get("phone");
    const avatarFile = formData.get("avatar");

    // Handle file upload if avatar exists
    let avatarUrl = null;
    if (avatarFile && avatarFile.size > 0) {
      avatarUrl = await saveFile(avatarFile);
    }

    // Create user data object
    const userData = {
      email,
      name,
      phone: phone || null,
      emailVerified: true,
    };

    // Only add avatar if it exists
    if (avatarUrl) {
      userData.avatar = avatarUrl;
    }

    // Create user in database
    const user = await prisma.user.create({
      data: userData,
    });

    // Import jwt if not already imported at the top
    const jwt = require('jsonwebtoken');
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}