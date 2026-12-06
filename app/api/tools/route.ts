import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";

export async function GET() {
  const tools = await prisma.tool.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(tools);
}

export async function POST(req: Request) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Tool name is required" }, { status: 400 });
  }
  const created = await prisma.tool.create({
    data: { name },
  });
  return NextResponse.json(created);
}
