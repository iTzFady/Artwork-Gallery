import mongoose, { Schema } from "mongoose";

const VoteSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, trim: true, maxlength: 1000, default: "" },
  date: { type: Date, default: Date.now },
});

const ArtworkSchema = new Schema(
  {
    description: { type: String, trim: true, maxlength: 500, default: "" },
    imagePath: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true,
    },
    votes: [VoteSchema],
  },
  { timestamps: true },
);

ArtworkSchema.index({ room: 1, createdBy: 1 }, { unique: true });

export default mongoose.models.Artwork ||
  mongoose.model("Artwork", ArtworkSchema);
