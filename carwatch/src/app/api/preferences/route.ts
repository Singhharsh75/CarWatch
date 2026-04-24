import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import PreferenceRun from "@/models/PreferenceRun";
import User from "@/models/User";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";
import { CreatePreferenceRunSchema } from "@/lib/validations";

// POST /api/preferences
export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const body = await req.json();
    const parsed = CreatePreferenceRunSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400, parsed.error.flatten());

    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const run = await PreferenceRun.create({
      userId: user._id,
      answers: parsed.data.answers,
      status: parsed.data.status,
    });

    return apiSuccess({ preferenceRunId: run._id, status: run.status }, 201);
  } catch (err) {
    return handleUnknownError(err);
  }
}

// GET /api/preferences — list all runs for the user
export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    await connectDB();
    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const runs = await PreferenceRun.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .select("status answers.budget createdAt generatedShortlist")
      .limit(20)
      .lean();

    return apiSuccess(runs);
  } catch (err) {
    return handleUnknownError(err);
  }
}
