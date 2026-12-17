import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireUser, jsonError, findRoomByCodeOrId } from "@/lib/server/api";

export async function POST(request) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const body = await request.json().catch(() => ({}));
    const code = String(body.code || "").trim();
    if (!code) return jsonError("Room code is required.", 400);

    const room = await findRoomByCodeOrId(code);
    if (!room)
      return jsonError("Room not found. Check the code and try again.", 404);

    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = room.invitedUsers.some((id) => id.toString() === userId);
    if (!isOwner && !isMember) {
      room.invitedUsers.push(user._id);
      await room.save();
    }

    return NextResponse.json({
      roomId: room._id.toString(),
      code: room.inviteCode,
      status: room.status,
    });
  } catch {
    return jsonError("Failed to join room.", 500);
  }
}
