import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";

type PortfolioStyle = "bryl-minimal" | "retro-mono";

function toPortfolioStyle(value: string | null | undefined): PortfolioStyle {
  return value === "mono" ? "retro-mono" : "bryl-minimal";
}

export async function GET() {
  try {
    const bio = await prisma.bio.findFirst({ select: { portfolioStyle: true } });
    return NextResponse.json(
      { style: toPortfolioStyle(bio?.portfolioStyle) },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/portfolio-style failed:", error);
    return NextResponse.json({ error: "Failed to load portfolio style" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || !("style" in body)) {
      return NextResponse.json({ error: "Invalid portfolio style" }, { status: 400 });
    }
    const style = body.style;
    if (style !== "bryl-minimal" && style !== "retro-mono") {
      return NextResponse.json({ error: "Invalid portfolio style" }, { status: 400 });
    }

    const bio = await prisma.bio.findFirst({ select: { id: true } });
    if (!bio) {
      return NextResponse.json({ error: "Save your bio before changing the portfolio style" }, { status: 409 });
    }

    await prisma.bio.update({
      where: { id: bio.id },
      data: { portfolioStyle: style === "retro-mono" ? "mono" : "classic" },
    });

    return NextResponse.json({ style });
  } catch (error) {
    console.error("PUT /api/portfolio-style failed:", error);
    return NextResponse.json({ error: "Failed to save portfolio style" }, { status: 500 });
  }
}
