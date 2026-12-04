import { NextResponse } from "next/server";
import { headers } from "next/headers";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function isAuthed() {
  const session = await auth.api.getSession({ headers: await headers() });
  return !!session;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown) =>
  Array.isArray(v) ? v.map((x) => str(x)).filter(Boolean) : [];

const LEVEL_CLASSES: Record<string, string> = {
  College: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "Senior High School": "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "Junior High School": "border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  Elementary: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
};

export function parseEducation(body: any) {
  const level = str(body?.level) || "Other";
  return {
    level,
    levelClass: LEVEL_CLASSES[level] ?? "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    school: str(body?.school),
    program: str(body?.program),
    years: str(body?.years),
    address: str(body?.address),
    description: str(body?.description),
    expandLabel: str(body?.expandLabel),
    expandItems: list(body?.expandItems),
    sortOrder: Number.isInteger(body?.sortOrder) ? body.sortOrder : 0,
  };
}

export async function GET() {
  const items = await prisma.education.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = parseEducation(await req.json().catch(() => null));
  if (!data.level || !data.school || !data.program || !data.years) {
    return NextResponse.json({ error: "Level, school, program and years are required" }, { status: 400 });
  }
  const created = await prisma.education.create({ data });
  return NextResponse.json(created, { status: 201 });
}
