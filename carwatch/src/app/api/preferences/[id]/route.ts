import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import PreferenceRun from "@/models/PreferenceRun";
import User from "@/models/User";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";
import { CreatePreferenceRunSchema } from "@/lib/validations";

type Params = { params: Promise<{ id: string }> };

// GET /api/preferences/:id
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const { id } = await params;
    await connectDB();

    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const run = await PreferenceRun.findOne({ _id: id, userId: user._id }).lean();
    if (!run) return apiError("Preference run not found", 404);

    return apiSuccess(run);
  } catch (err) {
    return handleUnknownError(err);
  }
}

// PATCH /api/preferences/:id — update answers / advance steps
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const { id } = await params;
    const body = await req.json();
    const parsed = CreatePreferenceRunSchema.partial().safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400, parsed.error.flatten());

    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const run = await PreferenceRun.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: { answers: parsed.data.answers, status: parsed.data.status } },
      { new: true }
    );
    if (!run) return apiError("Preference run not found", 404);

    return apiSuccess(run);
  } catch (err) {
    return handleUnknownError(err);
  }
}
