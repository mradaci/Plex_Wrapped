import { NextRequest, NextResponse } from "next/server";
import { requestPin } from "@/lib/auth/plex";
import { getConfig } from "@/lib/config";
import { logger } from "@/lib/logger";

export async function POST(_req: NextRequest) {
  try {
    const config = await getConfig();
    const { pinId, code, authUrl } = await requestPin(config.plexClientId);
    return NextResponse.json({ pinId, code, authUrl });
  } catch (err) {
    logger.error({ err }, "Failed to request Plex PIN");
    return NextResponse.json({ error: "Failed to request Plex PIN" }, { status: 502 });
  }
}
