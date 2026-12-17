import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { connectDB } from "@/lib/db";
import Room from "@/lib/models/Room";
import { requireUser, jsonError } from "@/lib/server/api";

const nanoid = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 8);

async function generateCode() {
  for (let i = 0; i < 10; i++) {
    const code = nanoid();
    const exists = await Room.findOne({ inviteCode: code }).lean();
    if (!exists) return code;
  }
  throw new Error("Could not generate a room code");
}

export async function POST() {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const inviteCode = await generateCode();
    const room = await Room.create({
      owner: user._id,
      inviteCode,
      invitedUsers: [],
    });
    return NextResponse.json(
      {
        roomId: room._id.toString(),
        code: room.inviteCode,
      },
      { status: 201 },
    );
  } catch {
    return jsonError("Failed to create room.", 500);
  }
}
