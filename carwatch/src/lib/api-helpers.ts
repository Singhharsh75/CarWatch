import { NextResponse } from "next/server";
import logger from "./logger";

export type ApiError = {
  message: string;
  status: number;
};

export function apiError(message: string, status: number, detail?: unknown): NextResponse {
  logger.error({ message, detail, status }, "API Error");
  return NextResponse.json({ error: message }, { status });
}

export function apiSuccess<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function handleUnknownError(err: unknown): NextResponse {
  if (err instanceof Error) {
    logger.error({ err: err.message, stack: err.stack }, "Unhandled API error");
  }
  return apiError("Internal server error", 500);
}
