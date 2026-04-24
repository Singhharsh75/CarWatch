import { z } from "zod";

// ─── Shared enums ─────────────────────────────────────────────────────────────

export const UseCaseEnum = z.enum([
  "daily-commute",
  "family-road-trips",
  "off-road-adventure",
  "city-highway",
  "status-luxury",
]);

export const BodyTypeEnum = z.enum([
  "hatchback",
  "sedan",
  "suv",
  "mpv",
  "coupe",
  "pickup",
]);

export const FuelTypeEnum = z.enum([
  "petrol",
  "diesel",
  "electric",
  "hybrid",
  "unknown",
]);

export const FeaturePriorityEnum = z.enum([
  "safety",
  "mileage",
  "boot-space",
  "infotainment",
  "sunroof",
  "adas",
  "comfort",
  "performance",
]);

// ─── Preference run ────────────────────────────────────────────────────────────

export const PreferenceAnswersSchema = z.object({
  budget: z
    .object({
      min: z.number().min(0),
      max: z.number().min(0),
    })
    .optional(),
  useCase: z.array(UseCaseEnum).optional(),
  bodyTypes: z.array(BodyTypeEnum).optional(),
  fuel: FuelTypeEnum.optional(),
  featurePriorities: z.array(FeaturePriorityEnum).max(3).optional(),
  dealBreakers: z.array(z.string().max(100)).optional(),
  aestheticChoices: z.array(z.string().max(50)).optional(),
});

export const CreatePreferenceRunSchema = z.object({
  answers: PreferenceAnswersSchema,
  status: z.enum(["in_progress", "completed"]).default("in_progress"),
});

// ─── Shortlist ─────────────────────────────────────────────────────────────────

export const CreateShortlistSchema = z.object({
  name: z.string().min(1).max(100).default("My Shortlist"),
  vehicleIds: z.array(z.string()).max(50).default([]),
});

export const UpdateShortlistSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  vehicleIds: z.array(z.string()).max(50).optional(),
});

// ─── Vehicles ─────────────────────────────────────────────────────────────────

export const VehicleCompareQuerySchema = z.object({
  ids: z.string().transform((s) => s.split(",").slice(0, 3)), // max 3 for comparison
});

export const VehicleListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  bodyType: BodyTypeEnum.optional(),
  fuelType: FuelTypeEnum.optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
});
