import { NextResponse } from "next/server";
import { loadVotes, readRawVoteFile } from "@/lib/votes";

export const dynamic = "force-static";

export function generateStaticParams() {
  return loadVotes().map((vote) => ({ id: vote.id }));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const raw = readRawVoteFile(id);

  if (!raw) {
    return NextResponse.json(
      { error: "VOTE_RECORD_NOT_FOUND", id },
      { status: 404 }
    );
  }

  return new NextResponse(raw, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
