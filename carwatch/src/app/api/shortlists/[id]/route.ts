import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Shortlist from "@/models/Shortlist";
import User from "@/models/User";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";
import { UpdateShortlistSchema } from "@/lib/validations";
import { v4 as uuidv4 } from "uuid";

type Params = { params: Promise<{ id: string }> };

// PUT /api/shortlists/:id
export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const { id } = await params;
    const body = await req.json();
    const parsed = UpdateShortlistSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400, parsed.error.flatten());

    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const update: Record<string, unknown> = {};
    if (parsed.data.name) update.name = parsed.data.name;
    if (parsed.data.vehicleIds) update.vehicles = parsed.data.vehicleIds;

    const shortlist = await Shortlist.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: update },
      { new: true }
    );
    if (!shortlist) return apiError("Shortlist not found", 404);

    return apiSuccess(shortlist);
  } catch (err) {
    return handleUnknownError(err);
  }
}

// DELETE /api/shortlists/:id
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const { id } = await params;
    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const shortlist = await Shortlist.findOneAndDelete({ _id: id, userId: user._id });
    if (!shortlist) return apiError("Shortlist not found", 404);

    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleUnknownError(err);
  }
}

// POST /api/shortlists/:id/share — generate a share token
export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const { id } = await params;
    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const shortlist = await Shortlist.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: { shareToken: uuidv4() } },
      { new: true }
    );
    if (!shortlist) return apiError("Shortlist not found", 404);

    return apiSuccess({ shareToken: shortlist.shareToken });
  } catch (err) {
    return handleUnknownError(err);
  }
}
