import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Artwork from "@/lib/models/Artwork";
import { requireUser, jsonError, findRoomByCodeOrId } from "@/lib/server/api";

export async function POST(_request, { params }) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { code } = await params;
    const room = await findRoomByCodeOrId(code);
    if (!room) return jsonError("Room not found.", 404);

    if (room.owner.toString() !== user._id.toString()) {
      return jsonError("Only the room owner can end the competition.", 403);
    }
    if (room.status === "ended") {
      return NextResponse.json({
        message: "Competition already ended.",
        winners: room.winners,
      });
    }

    const topArtworks = await Artwork.aggregate([
      { $match: { room: room._id } },
      {
        $addFields: {
          totalRating: { $sum: "$votes.rating" },
          voteCount: { $size: "$votes" },
        },
      },
      { $sort: { totalRating: -1, voteCount: -1, createdAt: 1 } },
      { $limit: 6 },
      { $project: { _id: 1 } },
    ]);

    room.status = "ended";
    room.winners = topArtworks.map((a) => a._id);
    await room.save();

    return NextResponse.json({
      message: "Competition ended.",
      winnerIds: room.winners.map((id) => id.toString()),
    });
  } catch {
    return jsonError("Failed to end competition.", 500);
  }
}
