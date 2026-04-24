import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Shortlist from "@/models/Shortlist";
import User from "@/models/User";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";
import { CreateShortlistSchema } from "@/lib/validations";

// GET /api/shortlists
export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const shortlists = await Shortlist.find({ userId: user._id })
      .populate("vehicles", "make model variant year priceExShowroom images bodyType fuelType")
      .sort({ updatedAt: -1 })
      .lean();

    return apiSuccess(shortlists);
  } catch (err) {
    return handleUnknownError(err);
  }
}

// POST /api/shortlists
export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const body = await req.json();
    const parsed = CreateShortlistSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400, parsed.error.flatten());

    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const shortlist = await Shortlist.create({
      userId: user._id,
      name: parsed.data.name,
      vehicles: parsed.data.vehicleIds,
    });

    return apiSuccess(shortlist, 201);
  } catch (err) {
    return handleUnknownError(err);
  }
}
