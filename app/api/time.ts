import { NextResponse } from "next/server";

export async function GET() {
  // Vreme po Srbiji (CET)
  const now = new Date().toLocaleString("en-US", { timeZone: "Europe/Belgrade" });
  return NextResponse.json({ time: now });
}
