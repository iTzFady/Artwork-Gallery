import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Artwork from "@/lib/models/Artwork";
import { requireUser, jsonError, findRoomByCodeOrId } from "@/lib/server/api";
import { saveUpload, deleteUpload } from "@/lib/server/storage";

export async function GET(request) {
  const { user, error } = await requireUser();
  if (error) return error;
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const roomCode = searchParams.get("room");
    if (!roomCode) return jsonError("Room code is required.", 400);

    const room = await findRoomByCodeOrId(roomCode);
    if (!room) return jsonError("Room not found.", 404);

    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = room.invitedUsers.some((id) => id.toString() === userId);
    if (!isOwner && !isMember)
      return jsonError("You are not a member of this room.", 403);

    const artworks = await Artwork.find({ room: room._id })
      .populate("createdBy", "name profilePicture")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      artworks: artworks.map((a) => ({
        id: a._id.toString(),
        description: a.description || "",
        imagePath: a.imagePath,
        createdBy: {
          id: a.createdBy?._id?.toString?.() || "",
          name: a.createdBy?.name || "Unknown",
          profilePicture: a.createdBy?.profilePicture || "",
        },
        totalRating: (a.votes || []).reduce((s, v) => s + (v.rating || 0), 0),
        voteCount: (a.votes || []).length,
        createdAt: a.createdAt,
      })),
    });
  } catch {
    return jsonError("Failed to load artworks.", 500);
  }
}

export async function POST(request) {
  const { user, error } = await requireUser();
  if (error) return error;
  let savedPath = "";
  try {
    await connectDB();
    const form = await request.formData();
    const description = String(form.get("description") || "")
      .trim()
      .slice(0, 500);
    const roomCode = String(form.get("roomCode") || "").trim();
    const image = form.get("image");

    if (!roomCode) return jsonError("Room code is required.", 400);

    const room = await findRoomByCodeOrId(roomCode);
    if (!room) return jsonError("Room not found.", 404);
    if (room.status === "ended")
      return jsonError("This competition has ended.", 403);

    const userId = user._id.toString();
    const isOwner = room.owner.toString() === userId;
    const isMember = room.invitedUsers.some((id) => id.toString() === userId);
    if (!isOwner && !isMember) {
      return jsonError("You must join the room before uploading.", 403);
    }

    const existing = await Artwork.findOne({
      createdBy: user._id,
      room: room._id,
    });
    if (existing) {
      return jsonError("You can only upload one artwork per room.", 409, {
        code: "ALREADY_UPLOADED",
      });
    }

    if (!image || typeof image === "string" || image.size === 0) {
      return jsonError("Please select an image to upload.", 400);
    }

    savedPath = await saveUpload(image, "artworks");

    const artwork = await Artwork.create({
      description,
      imagePath: savedPath,
      createdBy: user._id,
      room: room._id,
    });

    return NextResponse.json(
      {
        artwork: {
          id: artwork._id.toString(),
          description: artwork.description,
          imagePath: artwork.imagePath,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    if (savedPath) await deleteUpload(savedPath);
    if (err?.code === 11000) {
      return jsonError("You can only upload one artwork per room.", 409, {
        code: "ALREADY_UPLOADED",
      });
    }
    const message = err instanceof Error ? err.message : "Upload failed.";
    const safe = /image|file|size|upload/i.test(message)
      ? message
      : "Upload failed. Please try again.";
    return jsonError(safe, 400);
  }
}
