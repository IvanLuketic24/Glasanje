import { NextResponse } from "next/server";
import Database from "better-sqlite3";

export const dynamic = "force-dynamic"; // obavezno za server-side POST

const db = new Database("votes.db");

export async function POST() {
  db.prepare(`DELETE FROM votes`).run();
  return NextResponse.json({ success: true });
}
