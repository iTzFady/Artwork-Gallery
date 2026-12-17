import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/api";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  return NextResponse.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture || "",
    },
  });
}
