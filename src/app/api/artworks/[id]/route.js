import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Artwork from "@/lib/models/Artwork";
import { requireUser, jsonError, isValidObjectId } from "@/lib/server/api";
import { deleteUpload } from "@/lib/server/storage";

export async function GET(_request, { params }) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { id } = await params;
    if (!isValidObjectId(id)) return jsonError("Artwork not found.", 404);

    const artwork = await Artwork.findById(id)
      .populate("createdBy", "name profilePicture")
      .populate("room", "status inviteCode owner invitedUsers");
    if (!artwork) return jsonError("Artwork not found.", 404);

    const room = artwork.room;
    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = (room.invitedUsers || []).some(
      (m) => m.toString() === userId,
    );
    if (!isOwner && !isMember)
      return jsonError("You are not a member of this room.", 403);

    return NextResponse.json({
      artwork: {
        id: artwork._id.toString(),
        description: artwork.description || "",
        imagePath: artwork.imagePath,
        createdBy: {
          id: artwork.createdBy?._id?.toString?.() || "",
          name: artwork.createdBy?.name || "Unknown",
          profilePicture: artwork.createdBy?.profilePicture || "",
        },
        room: {
          id: room._id.toString(),
          code: room.inviteCode,
          status: room.status,
        },
        totalRating: (artwork.votes || []).reduce(
          (s, v) => s + (v.rating || 0),
          0,
        ),
        voteCount: (artwork.votes || []).length,
      },
    });
  } catch {
    return jsonError("Failed to load artwork.", 500);
  }
}

export async function DELETE(_request, { params }) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { id } = await params;
    if (!isValidObjectId(id)) return jsonError("Artwork not found.", 404);

    const artwork = await Artwork.findById(id).populate("room", "status");
    if (!artwork) return jsonError("Artwork not found.", 404);

    if (artwork.createdBy.toString() !== user._id.toString()) {
      return jsonError("You can only delete your own artwork.", 403);
    }
    if (artwork.room?.status === "ended") {
      return jsonError("This competition has ended.", 403);
    }

    await deleteUpload(artwork.imagePath);
    await artwork.deleteOne();
    return NextResponse.json({ message: "Artwork deleted." });
  } catch {
    return jsonError("Failed to delete artwork.", 500);
  }
}
