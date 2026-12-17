import mongoose, { Schema } from "mongoose";

const RoomSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    invitedUsers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    inviteCode: { type: String, unique: true, required: true, index: true },
    status: { type: String, enum: ["active", "ended"], default: "active" },
    winners: [{ type: Schema.Types.ObjectId, ref: "Artwork" }],
  },
  { timestamps: true },
);

export default mongoose.models.Room || mongoose.model("Room", RoomSchema);
