import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Artwork from "@/lib/models/Artwork";
import { requireUser, jsonError, isValidObjectId } from "@/lib/server/api";

export async function GET(_request, { params }) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { id } = await params;
    if (!isValidObjectId(id)) return jsonError("Artwork not found.", 404);

    const artwork = await Artwork.findById(id)
      .populate("room", "owner invitedUsers")
      .populate("votes.user", "name profilePicture");
    if (!artwork) return jsonError("Artwork not found.", 404);

    const room = artwork.room;
    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = (room.invitedUsers || []).some(
      (m) => m.toString() === userId,
    );
    if (!isOwner && !isMember)
      return jsonError("You are not a member of this room.", 403);

    const reviews = (artwork.votes || [])
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((v) => ({
        id: v._id.toString(),
        rating: v.rating,
        review: v.review || "",
        date: v.date,
        user: {
          id: v.user?._id?.toString?.() || "",
          name: v.user?.name || "Anonymous",
          profilePicture: v.user?.profilePicture || "",
        },
      }));

    return NextResponse.json({ reviews });
  } catch {
    return jsonError("Failed to load reviews.", 500);
  }
}
