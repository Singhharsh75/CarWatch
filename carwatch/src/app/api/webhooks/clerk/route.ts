import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import logger from "@/lib/logger";

// Clerk webhook — syncs user data to MongoDB
// Signature verified via svix (OWASP A08)
export async function POST(req: NextRequest) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  if (!WEBHOOK_SECRET) {
    logger.error("CLERK_WEBHOOK_SECRET not set");
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const svix_id = req.headers.get("svix-id");
  const svix_timestamp = req.headers.get("svix-timestamp");
  const svix_signature = req.headers.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const payload = await req.text();

  let event: { type: string; data: { id: string; email_addresses: { email_address: string }[]; first_name?: string; last_name?: string } };

  try {
    const wh = new Webhook(WEBHOOK_SECRET);
    event = wh.verify(payload, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as typeof event;
  } catch (err) {
    logger.warn({ err }, "Clerk webhook signature verification failed");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  await connectDB();

  const { type, data } = event;
  const email = data.email_addresses?.[0]?.email_address ?? "";
  const displayName = [data.first_name, data.last_name].filter(Boolean).join(" ") || email;

  try {
    if (type === "user.created") {
      await User.create({ clerkId: data.id, email, displayName });
      logger.info({ clerkId: data.id }, "User created via webhook");
    } else if (type === "user.updated") {
      await User.findOneAndUpdate(
        { clerkId: data.id },
        { $set: { email, displayName } },
        { new: true }
      );
      logger.info({ clerkId: data.id }, "User updated via webhook");
    }
  } catch (err) {
    logger.error({ err, type }, "Webhook DB sync error");
    return NextResponse.json({ error: "DB sync failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
