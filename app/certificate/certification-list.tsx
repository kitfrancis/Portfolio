"use client";

// app/certificate/certification-list.tsx
// Numbered accordion with issuer filter pills, styled to match the Projects page.

import { useMemo, useState } from "react";
import Image from "next/image";
import { Award, Check, Copy, ExternalLink, Plus, X } from "lucide-react";

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string; // yyyy-mm
  expiryDate?: string | null; // yyyy-mm, empty when it doesn't expire
  credentialId?: string | null;
  credentialUrl?: string | null;
  description?: string | null;
  skills: string[];
  imageUrl?: string | null;
  featured: boolean;
};

function formatMonth(value?: string | null) {
  if (!value) return "";
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function dateLine(c: Certification) {
  const start = formatMonth(c.issueDate);
  return c.expiryDate ? `${start} to ${formatMonth(c.expiryDate)}` : start;
}

export default function CertificationList({ certifications }: { certifications: Certification[] }) {
  const sorted = useMemo(
    () => [...certifications].sort((a, b) => b.issueDate.localeCompare(a.issueDate)),
    [certifications]
  );
  const issuers = useMemo(() => Array.from(new Set(sorted.map((c) => c.issuer))).sort(), [sorted]);

  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(sorted[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const thisMonth = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const items = sorted.filter((c) => filter === "all" || c.issuer === filter);

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard can be blocked; the ID is still visible to copy by hand.
    }
  }

  if (certifications.length === 0) {
    return (
      <div className="border-t border-cyan-600 py-16 text-center">
        <Award className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <p className="mt-4 font-medium">No certificates yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Certificates will appear here after they are added.</p>
      </div>
    );
  }

  return (
    <div>
      {issuers.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-3" role="group" aria-label="Filter by issuer">
          {["all", ...issuers].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={`rounded-full border px-4 py-1.5 font-mono text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                filter === name
                  ? "border-foreground bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      <ol className="border-t border-cyan-600">
        {items.map((c, i) => {
          const open = openId === c.id;
          const expired = !!c.expiryDate && c.expiryDate < thisMonth;
          return (
            <li key={c.id} className="border-b">
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`cert-${c.id}`}
                  onClick={() => setOpenId(open ? null : c.id)}
                  className="flex w-full items-start gap-5 py-7 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-8"
                >
                  <span className="w-8 shrink-0 pt-1.5 font-mono text-sm text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-3">
                      <span className="text-2xl font-bold tracking-tight">{c.title}</span>
                      {c.featured && (
                        <span className="rounded-full bg-primary px-2.5 py-0.5 font-mono text-xs font-normal text-primary-foreground">
                          Featured
                        </span>
                      )}
                      {expired && (
                        <span className="rounded-full border px-2.5 py-0.5 font-mono text-xs font-normal text-muted-foreground">
                          Expired
                        </span>
                      )}
                    </span>
                    <span className="mt-1 flex flex-wrap items-baseline gap-x-4 text-base font-normal text-muted-foreground">
                      {c.issuer}
                      <span className="font-mono text-sm">{dateLine(c)}</span>
                    </span>
                  </span>

                  {open ? (
                    <X className="mt-2 h-5 w-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Plus className="mt-2 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                </button>
              </h2>

              {open && (
                <div
                  id={`cert-${c.id}`}
                  className="grid gap-8 pb-10 sm:pl-16 md:grid-cols-[1fr_240px]"
                >
                  <div className="space-y-5">
                    {c.description && (
                      <p className="max-w-prose text-lg leading-relaxed text-muted-foreground">{c.description}</p>
                    )}

                    {c.skills.length > 0 && (
                      <ul className="flex flex-wrap gap-2">
                        {c.skills.map((s) => (
                          <li key={s} className="rounded-md border px-3 py-1 font-mono text-sm">
                            {s}
                          </li>
                        ))}
                      </ul>
                    )}

                    {(c.credentialId || c.credentialUrl) && (
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        {c.credentialId && (
                          <button
                            type="button"
                            onClick={() => copy(c.id, c.credentialId!)}
                            className="inline-flex items-center gap-2 rounded-md font-mono text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {copiedId === c.id ? (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Copy className="h-4 w-4" aria-hidden="true" />
                            )}
                            {copiedId === c.id ? "Copied" : `ID ${c.credentialId}`}
                          </button>
                        )}
                        {c.credentialUrl && (
                          <a
                            href={c.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Verify credential
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="relative aspect-12/7 overflow-hidden rounded-xl border bg-muted">
                    {c.imageUrl ? (
                      <Image
                        src={c.imageUrl}
                        alt={`${c.title} certificate`}
                        fill
                        sizes="240px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground/40">
                        <Award className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}