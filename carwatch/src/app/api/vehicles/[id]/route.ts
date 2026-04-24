import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Vehicle from "@/models/Vehicle";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";

type Params = { params: Promise<{ id: string }> };

// GET /api/vehicles/:id
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { userId } = await auth();
    if (!userId) return apiError("Unauthorized", 401);

    const { id } = await params;
    await connectDB();

    const vehicle = await Vehicle.findOne({ _id: id, isActive: true }).lean();
    if (!vehicle) return apiError("Vehicle not found", 404);

    return apiSuccess(vehicle);
  } catch (err) {
    return handleUnknownError(err);
  }
}
