import { NextRequest, NextResponse } from "next/server";
import { pollPin, getPlexUser } from "@/lib/auth/plex";
import { signToken, setSessionCookie } from "@/lib/auth/jwt";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getConfig } from "@/lib/config";
import { logger } from "@/lib/logger";
import { eq, count } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function GET(req: NextRequest) {
  const pinId = req.nextUrl.searchParams.get("pinId");
  if (!pinId) {
    return NextResponse.json({ error: "Missing pinId" }, { status: 400 });
  }

  try {
    const config = await getConfig();
    const authToken = await pollPin(parseInt(pinId), config.plexClientId);

    if (!authToken) {
      return NextResponse.json({ status: "pending" });
    }

    // Fetch Plex user details
    const plexUser = await getPlexUser(authToken, config.plexClientId);

    // Check if this is the very first user (will become admin)
    const [{ value: userCount }] = await db
      .select({ value: count() })
      .from(users);
    const isFirstUser = userCount === 0;

    // Upsert user
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.plexId, String(plexUser.id)))
      .limit(1);

    let userId: string;
    let isAdmin: boolean;

    if (existingUser.length === 0) {
      // New user
      userId = randomUUID();
      isAdmin = isFirstUser;
      await db.insert(users).values({
        id: userId,
        plexId: String(plexUser.id),
        plexUsername: plexUser.username,
        plexEmail: plexUser.email,
        plexThumb: plexUser.thumb,
        isAdmin,
        lastLoginAt: new Date(),
      });
      logger.info({ userId, username: plexUser.username, isAdmin }, "New user registered");
    } else {
      const user = existingUser[0];
      userId = user.id;
      isAdmin = user.isAdmin;
      // Update login time and refresh Plex profile info
      await db
        .update(users)
        .set({
          plexUsername: plexUser.username,
          plexEmail: plexUser.email,
          plexThumb: plexUser.thumb,
          lastLoginAt: new Date(),
        })
        .where(eq(users.id, userId));
      logger.info({ userId, username: plexUser.username }, "User logged in");
    }

    // Sign JWT and set cookie
    const token = await signToken({ userId, plexId: String(plexUser.id), isAdmin });
    const response = NextResponse.json({ status: "authorized" });
    setSessionCookie(response, token);

    return response;
  } catch (err) {
    logger.error({ err }, "Plex callback failed");
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
