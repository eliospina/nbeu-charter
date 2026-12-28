import { NextResponse } from "next/server";
import { readCanonicalPrompt } from "@/lib/votes";

export const dynamic = "force-static";

export function GET() {
  const prompt = readCanonicalPrompt();
  return new NextResponse(prompt + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
