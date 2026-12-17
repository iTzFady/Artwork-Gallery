import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { jsonError } from "@/lib/server/api";
import { signSession, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return jsonError("Email and password are required.", 400);
    }

    const user = await User.findOne({ email });
    if (!user) {
      return jsonError("Invalid email or password.", 401);
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return jsonError("Invalid email or password.", 401);
    }

    const token = await signSession({ sub: user._id.toString() });
    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture || "",
      },
    });

    const opts = sessionCookieOptions();
    res.cookies.set({ ...opts, name: SESSION_COOKIE, value: token });
    return res;
  } catch {
    return jsonError("Login failed. Please try again.", 500);
  }
}
