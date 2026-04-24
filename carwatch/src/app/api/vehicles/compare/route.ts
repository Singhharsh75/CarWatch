import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Vehicle from "@/models/Vehicle";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";
import { VehicleCompareQuerySchema } from "@/lib/validations";

// GET /api/vehicles/compare?ids=a,b,c
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return apiError("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const parsed = VehicleCompareQuerySchema.safeParse({ ids: searchParams.get("ids") });
    if (!parsed.success) return apiError("Invalid query", 400);

    await connectDB();
    const vehicles = await Vehicle.find({
      _id: { $in: parsed.data.ids },
      isActive: true,
    }).lean();

    return apiSuccess(vehicles);
  } catch (err) {
    return handleUnknownError(err);
  }
}
