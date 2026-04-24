import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import PreferenceRun from "@/models/PreferenceRun";
import Vehicle from "@/models/Vehicle";
import User from "@/models/User";
import { scoreVehicles } from "@/lib/recommendation-engine";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";

type Params = { params: Promise<{ preferenceRunId: string }> };

// GET /api/recommendations/:preferenceRunId
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return apiError("Unauthorized", 401);

    const { preferenceRunId } = await params;
    await connectDB();

    const user = await User.findOne({ clerkId });
    if (!user) return apiError("User not found", 404);

    const run = await PreferenceRun.findOne({ _id: preferenceRunId, userId: user._id });
    if (!run) return apiError("Preference run not found", 404);

    // Build a DB filter to pre-narrow the vehicle universe before scoring
    const { budget, bodyTypes, fuel } = run.answers;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dbFilter: Record<string, any> = { isActive: true };
    if (budget?.max) dbFilter.priceExShowroom = { $lte: budget.max * 1.1 }; // 10% over-budget tolerance
    if (bodyTypes?.length) dbFilter.bodyType = { $in: bodyTypes };
    if (fuel && fuel !== "unknown") dbFilter.fuelType = fuel;

    const vehicles = await Vehicle.find(dbFilter).limit(100).lean();
    const scored = scoreVehicles(vehicles, run.answers);

    const primaryShortlist = scored.slice(0, 5);
    const worthALook = scored.slice(5, 10);

    // Persist the shortlist IDs back to the run
    await PreferenceRun.findByIdAndUpdate(preferenceRunId, {
      generatedShortlist: primaryShortlist.map((s) => s.vehicle._id),
      status: "completed",
    });

    return apiSuccess({ primaryShortlist, worthALook });
  } catch (err) {
    return handleUnknownError(err);
  }
}
