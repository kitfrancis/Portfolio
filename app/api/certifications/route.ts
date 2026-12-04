import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireSession } from "@/lib/require-session";

export const dynamic = "force-dynamic";

type CertificationInput = {
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  description: string;
  skills: string[];
  imageUrl: string | null;
  featured: boolean;
};

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const list = (value: unknown) =>
  Array.isArray(value) ? value.map(str).filter(Boolean) : [];
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

export function parseCertification(body: unknown): CertificationInput {
  const data = typeof body === "object" && body !== null
    ? body as Record<string, unknown>
    : {};
  const credentialUrl = str(data.credentialUrl);

  return {
    title: str(data.title),
    issuer: str(data.issuer),
    issueDate: str(data.issueDate),
    expiryDate: str(data.expiryDate) || null,
    credentialId: str(data.credentialId) || null,
    credentialUrl: credentialUrl || null,
    description: str(data.description),
    skills: list(data.skills),
    imageUrl: str(data.imageUrl) || null,
    featured: data.featured === true,
  };
}

function validateCertification(data: CertificationInput) {
  if (!data.title || !data.issuer || !monthPattern.test(data.issueDate)) {
    return "Title, issuer and a valid issue month are required";
  }
  if (data.expiryDate && !monthPattern.test(data.expiryDate)) {
    return "Expiry month must use YYYY-MM format";
  }
  if (data.expiryDate && data.expiryDate < data.issueDate) {
    return "Expiry month cannot be before the issue month";
  }
  if (data.credentialUrl) {
    try {
      const url = new URL(data.credentialUrl);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return "Credential URL must use HTTP or HTTPS";
      }
    } catch {
      return "Enter a valid credential URL";
    }
  }
  return null;
}

export async function GET() {
  const items = await prisma.certification.findMany({ orderBy: { issueDate: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  if (!(await requireSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = parseCertification(await req.json().catch(() => null));
  const error = validateCertification(data);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const created = await prisma.certification.create({ data });
  revalidatePath("/certificate");
  return NextResponse.json(created, { status: 201 });
}

export { validateCertification };
