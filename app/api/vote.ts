import { NextRequest, NextResponse } from "next/server";
import Database from "better-sqlite3";

const db = new Database("votes.db");

// Kreiranje tabele ako ne postoji
db.prepare(`
  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    surname TEXT,
    vote TEXT
  )
`).run();

export async function POST(req: NextRequest) {
  const { name, surname, vote } = await req.json();

  const nameLower = name.trim().toLowerCase();
  const surnameLower = surname.trim().toLowerCase();

  // Case-insensitive provera da li je osoba vec glasala
  const exists = db
    .prepare(`SELECT * FROM votes WHERE LOWER(name)=? AND LOWER(surname)=?`)
    .get(nameLower, surnameLower);

  if (exists) {
    return NextResponse.json({ error: "Već ste glasali!" }, { status: 400 });
  }

  // Upisujemo ime i prezime kako je korisnik uneo, ali provera je case-insensitive
  db.prepare(`INSERT INTO votes (name, surname, vote) VALUES (?, ?, ?)`).run(name, surname, vote);
  return NextResponse.json({ success: true });
}

export async function GET() {
  const rows = db.prepare(`SELECT * FROM votes`).all();
  const results = { optionA: 0, optionB: 0 };
  rows.forEach((r) => {
    results[r.vote]++;
  });

  return NextResponse.json({ results, voters: rows });
}
