import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";

export async function GET() {
  try {
    const bio = await prisma.bio.findFirst();
    return NextResponse.json(bio);
  } catch (error) {
    console.error("GET /api/bio failed:", error);
    return NextResponse.json({ error: "Failed to load bio" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    // Only accept the fields this site actually uses
    const data = {
      name: body.name,
      bio: body.bio,
      availability:
        typeof body.availability === "string"
          ? body.availability.trim()
          : "Available for internships & collabs • Antique, PH",
        tagline: typeof body.tagline === "string" && body.tagline.trim() ? body.tagline.trim()
          : "Fullstack Developer",
      imageUrl: body.imageUrl,
      seoTitle: typeof body.seoTitle === "string" ? body.seoTitle : "",
      seoDescription: typeof body.seoDescription === "string" ? body.seoDescription : "",
      ogTitle: typeof body.ogTitle === "string" ? body.ogTitle : "",
      ogDescription: typeof body.ogDescription === "string" ? body.ogDescription : "",
      ...(body.portfolioStyle === "mono" || body.portfolioStyle === "classic"
        ? { portfolioStyle: body.portfolioStyle }
        : {}),
    };
    const existing = await prisma.bio.findFirst();

    if (existing) {
      const updated = await prisma.bio.update({ where: { id: existing.id }, data });
      return NextResponse.json(updated);
    }

    const created = await prisma.bio.create({ data });
    return NextResponse.json(created);
  } catch (error) {
    console.error("POST /api/bio failed:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2022"
    ) {
      return NextResponse.json(
        { error: "The database is missing profile columns. Apply the latest Prisma migration and restart the app." },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: "Failed to save bio" }, { status: 500 });
  }
}