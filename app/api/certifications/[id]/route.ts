import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";
import { parseCertification, validateCertification } from "../route";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const data = parseCertification(await req.json().catch(() => null));
  const error = validateCertification(data);
  if (error) return NextResponse.json({ error }, { status: 400 });

  try {
    const updated = await prisma.certification.update({ where: { id }, data });
    revalidatePath("/certificate");
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Certification not found" }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    await prisma.certification.delete({ where: { id } });
    revalidatePath("/certificate");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Certification not found" }, { status: 404 });
  }
}
