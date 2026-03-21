import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { config } from "@/lib/db/schema";

export async function GET() {
  try {
    // Lightweight DB check
    await db.select().from(config).limit(1);
    return NextResponse.json({
      ok: true,
      version: process.env.npm_package_version ?? "0.1.0",
      dbConnected: true,
    });
  } catch {
    return NextResponse.json(
      { ok: false, dbConnected: false },
      { status: 503 }
    );
  }
}
