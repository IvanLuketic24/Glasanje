import { NextResponse } from "next/server";
import db from "@/db";

export async function POST(request) {
  const { name, surname, vote } = await request.json();

  const existing = db.prepare("SELECT * FROM votes WHERE name = ? AND surname = ?").get(name, surname);
  if (existing) {
    return NextResponse.json({ error: "Vec ste glasali" }, { status: 400 });
  }

  db.prepare("INSERT INTO votes (name, surname, vote) VALUES (?, ?, ?)").run(name, surname, vote);

  return NextResponse.json({ success: true });
}

export async function GET() {
  const allVotes = db.prepare("SELECT name, surname, vote FROM votes").all();

  const optionA = db.prepare("SELECT COUNT(*) as count FROM votes WHERE vote = 'optionA'").get().count;
  const optionB = db.prepare("SELECT COUNT(*) as count FROM votes WHERE vote = 'optionB'").get().count;

  return NextResponse.json({
    results: { optionA, optionB },
    voters: allVotes
  });
}
