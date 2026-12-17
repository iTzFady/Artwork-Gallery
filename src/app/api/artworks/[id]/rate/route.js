import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Artwork from "@/lib/models/Artwork";
import { requireUser, jsonError, isValidObjectId } from "@/lib/server/api";

export async function POST(request, { params }) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { id } = await params;
    if (!isValidObjectId(id)) return jsonError("Artwork not found.", 404);

    const body = await request.json().catch(() => ({}));
    const rating = Number(body.rating);
    const review = String(body.review || "")
      .trim()
      .slice(0, 1000);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return jsonError("Rating must be a whole number between 1 and 5.", 400);
    }

    const artwork = await Artwork.findById(id).populate(
      "room",
      "status owner invitedUsers",
    );
    if (!artwork) return jsonError("Artwork not found.", 404);

    const room = artwork.room;
    if (!room) return jsonError("Room not found.", 404);
    if (room.status === "ended")
      return jsonError("This competition has ended.", 403);

    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = (room.invitedUsers || []).some(
      (m) => m.toString() === userId,
    );
    if (!isOwner && !isMember)
      return jsonError("You are not a member of this room.", 403);

    if (artwork.createdBy.toString() === userId) {
      return jsonError("You can't rate your own artwork.", 403, {
        code: "SELF_VOTE_NOT_ALLOWED",
      });
    }

    const existing = artwork.votes.find((v) => v.user.toString() === userId);
    if (existing) {
      existing.rating = rating;
      existing.review = review;
      existing.date = new Date();
    } else {
      artwork.votes.push({ user: user._id, rating, review, date: new Date() });
    }

    await artwork.save();
    return NextResponse.json({ message: "Rating saved." });
  } catch {
    return jsonError("Failed to save rating.", 500);
  }
}
