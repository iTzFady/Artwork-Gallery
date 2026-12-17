import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireUser, jsonError, findRoomByCodeOrId } from "@/lib/server/api";

export async function GET(_request, { params }) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { code } = await params;
    const room = await findRoomByCodeOrId(code);
    if (!room) return jsonError("Room not found.", 404);

    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = room.invitedUsers.some((id) => id.toString() === userId);
    if (!isOwner && !isMember) {
      return jsonError("You are not a member of this room.", 403);
    }

    await room.populate({ path: "owner", select: "name profilePicture" });
    await room.populate({
      path: "winners",
      populate: { path: "createdBy", select: "name profilePicture" },
    });

    const winners = (room.winners || []).map((w) => {
      const votes = w.votes || [];
      const totalScore = votes.reduce((sum, v) => sum + (v.rating || 0), 0);
      return {
        id: w._id.toString(),
        imagePath: w.imagePath,
        description: w.description || "",
        voteCount: totalScore,
        voteTotal: votes.length,
        createdBy: w.createdBy
          ? {
              id: w.createdBy._id?.toString?.() || "",
              name: w.createdBy.name,
              profilePicture: w.createdBy.profilePicture || "",
            }
          : { name: "Unknown", profilePicture: "" },
      };
    });

    return NextResponse.json({
      room: {
        id: room._id.toString(),
        code: room.inviteCode,
        status: room.status,
        owner: {
          id: room.owner._id.toString(),
          name: room.owner.name,
          profilePicture: room.owner.profilePicture || "",
        },
        winners,
        isOwner,
      },
    });
  } catch {
    return jsonError("Failed to load room.", 500);
  }
}
