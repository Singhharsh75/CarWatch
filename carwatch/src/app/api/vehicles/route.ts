import { auth } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Vehicle from "@/models/Vehicle";
import { apiError, apiSuccess, handleUnknownError } from "@/lib/api-helpers";
import { VehicleListQuerySchema } from "@/lib/validations";

// GET /api/vehicles
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return apiError("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const parsed = VehicleListQuerySchema.safeParse(Object.fromEntries(searchParams));
    if (!parsed.success) return apiError("Invalid query parameters", 400, parsed.error.flatten());

    const { page, limit, bodyType, fuelType, minPrice, maxPrice } = parsed.data;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = { isActive: true };
    if (bodyType) filter.bodyType = bodyType;
    if (fuelType) filter.fuelType = fuelType;
    if (minPrice || maxPrice) {
      filter.priceExShowroom = {};
      if (minPrice) filter.priceExShowroom.$gte = minPrice;
      if (maxPrice) filter.priceExShowroom.$lte = maxPrice;
    }

    await connectDB();
    const [vehicles, total] = await Promise.all([
      Vehicle.find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-specs.features -pros -cons")
        .lean(),
      Vehicle.countDocuments(filter),
    ]);

    return apiSuccess({ vehicles, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    return handleUnknownError(err);
  }
}
