import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// Putanja do votes.json u root folderu
const votesFile = path.join(process.cwd(), "votes.json");

// Tip za red glasanja
type VoteRow = {
  name: string;
  surname: string;
  vote: "optionA" | "optionB";
};

function readVotes(): VoteRow[] {
  const data = fs.readFileSync(votesFile, "utf-8");
  const json = JSON.parse(data);
  return json.votes;
}

function writeVotes(votes: VoteRow[]) {
  fs.writeFileSync(votesFile, JSON.stringify({ votes }, null, 2));
}

export async function POST(req: NextRequest) {
  const { name, surname, vote } = await req.json();

  const votes = readVotes();

  // Case-insensitive provera da li je osoba vec glasala
  const exists = votes.find(
    (v) =>
      v.name.toLowerCase() === name.trim().toLowerCase() &&
      v.surname.toLowerCase() === surname.trim().toLowerCase()
  );

  if (exists) {
    return NextResponse.json({ error: "Već ste glasali!" }, { status: 400 });
  }

  // Dodavanje novog glasa
  votes.push({ name: name.trim(), surname: surname.trim(), vote });
  writeVotes(votes);

  return NextResponse.json({ success: true });
}

export async function GET() {
  const votes = readVotes();

  const results = { optionA: 0, optionB: 0 };
  votes.forEach((v) => {
    results[v.vote]++;
  });

  return NextResponse.json({ results, voters: votes });
}
