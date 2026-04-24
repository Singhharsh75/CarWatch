import { IPreferenceAnswers } from "@/models/PreferenceRun";
import { IVehicle } from "@/models/Vehicle";

/**
 * Recommendation Engine
 * ─────────────────────
 * Scoring weights (must sum to 1.0):
 *   Budget compliance   → 0.35
 *   Use-case fit        → 0.25
 *   Body type           → 0.15
 *   Feature priorities  → 0.15
 *   Aesthetics/tags     → 0.10
 */

const WEIGHTS = {
  budget: 0.35,
  useCase: 0.25,
  bodyType: 0.15,
  features: 0.15,
  aesthetics: 0.10,
};

// Mapping: use-case → preferred body types & tags
const USE_CASE_BODY_MAP: Record<string, string[]> = {
  "daily-commute": ["hatchback", "sedan"],
  "family-road-trips": ["suv", "mpv"],
  "off-road-adventure": ["suv", "pickup"],
  "city-highway": ["sedan", "hatchback", "suv"],
  "status-luxury": ["sedan", "coupe", "suv"],
};

const USE_CASE_TAG_MAP: Record<string, string[]> = {
  "daily-commute": ["efficient", "practical"],
  "family-road-trips": ["spacious", "comfortable"],
  "off-road-adventure": ["rugged", "capable"],
  "city-highway": ["versatile", "sporty"],
  "status-luxury": ["luxury", "elegant", "premium"],
};

const FEATURE_SPEC_MAP: Record<string, (v: IVehicle) => number> = {
  safety: (v) => (v.specs.safetyRating ?? 0) / 5,
  mileage: (v) => Math.min(parseFloat(v.specs.mileage || "0") / 25, 1),
  "boot-space": (v) => Math.min((v.specs.bootSpace ?? 0) / 500, 1),
  sunroof: (v) => (v.specs.features?.includes("sunroof") ? 1 : 0),
  adas: (v) => (v.specs.features?.includes("adas") ? 1 : 0),
  infotainment: (v) => (v.specs.features?.includes("infotainment") ? 1 : 0),
  comfort: (v) => (v.specs.features?.includes("ventilated-seats") ? 1 : 0.5),
  performance: (v) => Math.min(parseFloat(v.specs.power || "0") / 200, 1),
};

export interface ScoredVehicle {
  vehicle: IVehicle;
  score: number;
  matchPercent: number;
  explanation: string[];
}

function scoreBudget(vehicle: IVehicle, budget?: { min: number; max: number }): number {
  if (!budget || (!budget.min && !budget.max)) return 0.5; // no preference → neutral
  const price = vehicle.priceExShowroom;
  if (price >= budget.min && price <= budget.max) return 1.0;
  // Partial score for near-miss (within 10%)
  const overBy = price - budget.max;
  if (overBy > 0 && overBy / budget.max <= 0.1) return 0.6;
  return 0;
}

function scoreUseCase(vehicle: IVehicle, useCases?: string[]): number {
  if (!useCases?.length) return 0.5;
  const preferred = useCases.flatMap((uc) => USE_CASE_BODY_MAP[uc] ?? []);
  return preferred.includes(vehicle.bodyType.toLowerCase()) ? 1 : 0.2;
}

function scoreBodyType(vehicle: IVehicle, bodyTypes?: string[]): number {
  if (!bodyTypes?.length) return 0.5;
  return bodyTypes.map((b) => b.toLowerCase()).includes(vehicle.bodyType.toLowerCase()) ? 1 : 0;
}

function scoreFeatures(vehicle: IVehicle, priorities?: string[]): number {
  if (!priorities?.length) return 0.5;
  const scores = priorities.map((p) => (FEATURE_SPEC_MAP[p] ? FEATURE_SPEC_MAP[p](vehicle) : 0));
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

function scoreAesthetics(vehicle: IVehicle, choices?: string[], useCases?: string[]): number {
  const tags = vehicle.tags.map((t) => t.toLowerCase());
  const preferredTags = [
    ...(choices ?? []),
    ...(useCases ?? []).flatMap((uc) => USE_CASE_TAG_MAP[uc] ?? []),
  ].map((t) => t.toLowerCase());
  if (!preferredTags.length) return 0.5;
  const matches = preferredTags.filter((t) => tags.includes(t)).length;
  return Math.min(matches / preferredTags.length, 1);
}

function buildExplanation(
  vehicle: IVehicle,
  answers: Partial<IPreferenceAnswers>,
  components: Record<string, number>
): string[] {
  const lines: string[] = [];
  if (components.budget >= 0.9) lines.push(`Fits your ₹${(answers.budget?.min ?? 0) / 1e5}L–₹${(answers.budget?.max ?? 0) / 1e5}L budget`);
  if (components.useCase >= 0.9) lines.push(`Great match for your ${(answers.useCase ?? []).join(", ")} use case`);
  if (components.bodyType >= 0.9) lines.push(`Body type (${vehicle.bodyType}) matches your preference`);
  if (components.features >= 0.7) lines.push(`Covers your top feature priorities`);
  if (vehicle.specs.safetyRating >= 4) lines.push(`${vehicle.specs.safetyRating}★ safety rating`);
  return lines.length ? lines : ["Solid all-round choice for your requirements"];
}

export function scoreVehicles(
  vehicles: IVehicle[],
  answers: Partial<IPreferenceAnswers>
): ScoredVehicle[] {
  return vehicles
    .map((vehicle) => {
      const components = {
        budget: scoreBudget(vehicle, answers.budget),
        useCase: scoreUseCase(vehicle, answers.useCase),
        bodyType: scoreBodyType(vehicle, answers.bodyTypes),
        features: scoreFeatures(vehicle, answers.featurePriorities),
        aesthetics: scoreAesthetics(vehicle, answers.aestheticChoices, answers.useCase),
      };

      const rawScore =
        components.budget * WEIGHTS.budget +
        components.useCase * WEIGHTS.useCase +
        components.bodyType * WEIGHTS.bodyType +
        components.features * WEIGHTS.features +
        components.aesthetics * WEIGHTS.aesthetics;

      const score = Math.round(rawScore * 1000) / 1000;
      const matchPercent = Math.round(rawScore * 100);
      const explanation = buildExplanation(vehicle, answers, components);

      return { vehicle, score, matchPercent, explanation };
    })
    .sort((a, b) => b.score - a.score);
}
