import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Shortlist from "@/models/Shortlist";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";

type Params = { params: Promise<{ shareToken: string }> };

// GET /api/shortlists/shared/:shareToken — public, no auth required
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { shareToken } = await params;
    await connectDB();

    const shortlist = await Shortlist.findOne({ shareToken })
      .populate("vehicles", "make model variant year priceExShowroom images bodyType fuelType specs.mileage specs.seats")
      .select("-userId") // never expose the owner's ID
      .lean();

    if (!shortlist) return apiError("Shared shortlist not found", 404);

    return apiSuccess(shortlist);
  } catch (err) {
    return handleUnknownError(err);
  }
}
