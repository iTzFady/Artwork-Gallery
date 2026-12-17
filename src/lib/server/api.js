import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Room from "@/lib/models/Room";

export function jsonError(message, status = 400, extra = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.sub || !mongoose.isValidObjectId(session.sub)) {
    return { error: jsonError("Unauthorized", 401) };
  }
  await connectDB();
  const user = await User.findById(session.sub).select("-password");
  if (!user) {
    return { error: jsonError("Unauthorized", 401) };
  }
  return { user };
}

export function isValidObjectId(id) {
  return mongoose.isValidObjectId(id);
}

export async function findRoomByCodeOrId(identifier) {
  if (!identifier) return null;
  const byCode = await Room.findOne({ inviteCode: identifier.toUpperCase() });
  if (byCode) return byCode;
  if (isValidObjectId(identifier)) {
    return Room.findById(identifier);
  }
  return null;
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function safeFileName(name = "") {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "file";
}
