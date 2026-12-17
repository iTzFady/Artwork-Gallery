import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { jsonError } from "@/lib/server/api";
import { saveUpload, deleteUpload } from "@/lib/server/storage";

export async function POST(request) {
  let savedPhoto = "";
  try {
    await connectDB();
    const form = await request.formData();
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(form.get("password") || "");
    const profilePicture = form.get("profilePicture");

    if (!name || name.length < 2 || name.length > 80) {
      return jsonError("Name must be between 2 and 80 characters.", 400);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Please provide a valid email address.", 400);
    }
    if (!password || password.length < 8) {
      return jsonError("Password must be at least 8 characters.", 400);
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    if (
      profilePicture &&
      typeof profilePicture !== "string" &&
      profilePicture.size > 0
    ) {
      savedPhoto = await saveUpload(profilePicture, "profile-pics");
    }

    const hashed = await bcrypt.hash(password, 12);
    await User.create({
      name,
      email,
      password: hashed,
      profilePicture: savedPhoto,
    });

    return NextResponse.json({ message: "Account created." }, { status: 201 });
  } catch (err) {
    if (savedPhoto) await deleteUpload(savedPhoto);
    if (err?.code === 11000) {
      return jsonError("An account with this email already exists.", 409);
    }
    const message = err instanceof Error ? err.message : "Registration failed.";
    // Don't leak internal details; only surface known-safe messages.
    const safe = /image|file|password|email|name/i.test(message)
      ? message
      : "Registration failed. Please try again.";
    return jsonError(safe, 400);
  }
}
