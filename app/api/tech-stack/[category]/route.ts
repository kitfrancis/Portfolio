import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";
import { TECH_STACK_CATEGORIES, type StackCategory } from "@/lib/tech-stack";

function parseCategory(value: string): StackCategory | null {
  return TECH_STACK_CATEGORIES.some((category) => category.key === value)
    ? (value as StackCategory)
    : null;
}

async function findStackItems(category: StackCategory) {
  switch (category) {
    case "languages":
      return prisma.language.findMany({ orderBy: { createdAt: "desc" } });
    case "frontend":
      return prisma.frontendStack.findMany({ orderBy: { createdAt: "desc" } });
    case "mobile":
      return prisma.mobileStack.findMany({ orderBy: { createdAt: "desc" } });
    case "backend":
      return prisma.backendStack.findMany({ orderBy: { createdAt: "desc" } });
    case "devOps":
      return prisma.devOpsStack.findMany({ orderBy: { createdAt: "desc" } });
    case "aiTools":
      return prisma.aiTool.findMany({ orderBy: { createdAt: "desc" } });
    case "gameDevelopment":
      return prisma.gameDevStack.findMany({ orderBy: { createdAt: "desc" } });
  }
}

async function createStackItem(category: StackCategory, name: string) {
  switch (category) {
    case "languages":
      return prisma.language.create({ data: { name } });
    case "frontend":
      return prisma.frontendStack.create({ data: { name } });
    case "mobile":
      return prisma.mobileStack.create({ data: { name } });
    case "backend":
      return prisma.backendStack.create({ data: { name } });
    case "devOps":
      return prisma.devOpsStack.create({ data: { name } });
    case "aiTools":
      return prisma.aiTool.create({ data: { name } });
    case "gameDevelopment":
      return prisma.gameDevStack.create({ data: { name } });
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  const category = parseCategory((await params).category);
  if (!category) {
    return NextResponse.json({ error: "Invalid stack category" }, { status: 400 });
  }
  return NextResponse.json(await findStackItems(category));
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const category = parseCategory((await params).category);
  if (!category) {
    return NextResponse.json({ error: "Invalid stack category" }, { status: 400 });
  }

  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Stack item name is required" }, { status: 400 });
  }

  return NextResponse.json(await createStackItem(category, name));
}
