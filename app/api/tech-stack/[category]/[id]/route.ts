import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";
import { TECH_STACK_CATEGORIES, type StackCategory } from "@/lib/tech-stack";

function parseCategory(value: string): StackCategory | null {
  return TECH_STACK_CATEGORIES.some((category) => category.key === value)
    ? (value as StackCategory)
    : null;
}

async function deleteStackItem(category: StackCategory, id: string) {
  switch (category) {
    case "languages":
      await prisma.language.delete({ where: { id } });
      break;
    case "frontend":
      await prisma.frontendStack.delete({ where: { id } });
      break;
    case "mobile":
      await prisma.mobileStack.delete({ where: { id } });
      break;
    case "backend":
      await prisma.backendStack.delete({ where: { id } });
      break;
    case "devOps":
      await prisma.devOpsStack.delete({ where: { id } });
      break;
    case "aiTools":
      await prisma.aiTool.delete({ where: { id } });
      break;
    case "gameDevelopment":
      await prisma.gameDevStack.delete({ where: { id } });
      break;
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ category: string; id: string }> }
) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { category: categoryValue, id } = await params;
  const category = parseCategory(categoryValue);
  if (!category) {
    return NextResponse.json({ error: "Invalid stack category" }, { status: 400 });
  }

  await deleteStackItem(category, id);
  return NextResponse.json({ success: true });
}
