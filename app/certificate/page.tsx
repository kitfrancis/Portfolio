"use client";

// Suggested location: app/admin/certifications/new/page.tsx (adjust to your admin route)
// UI demo only: the Save button simulates a request. Wire it to your server action / Prisma call where marked.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Award, ArrowLeft, ExternalLink, ImagePlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormState = {
  title: string;
  issuer: string;
  issueDate: string; // yyyy-mm
  expiryDate: string; // yyyy-mm
  noExpiry: boolean;
  credentialId: string;
  credentialUrl: string;
  description: string;
  skills: string[];
  featured: boolean;
};

const initial: FormState = {
  title: "",
  issuer: "",
  issueDate: "",
  expiryDate: "",
  noExpiry: true,
  credentialId: "",
  credentialUrl: "",
  description: "",
  skills: [],
  featured: false,
};

function formatMonth(value: string) {
  if (!value) return "";
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function isValidUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function NewCertificationPage() {
  const [form, setForm] = useState<FormState>(initial);
  const [skillDraft, setSkillDraft] = useState("");
  const [image, setImage] = useState<{ url: string; name: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Free the temporary image URL when it changes or the page unmounts.
  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image.url);
    };
  }, [image]);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.title.trim()) e.title = "Enter the certification name.";
    if (!form.issuer.trim()) e.issuer = "Enter who issued it.";
    if (!form.issueDate) e.issueDate = "Pick the month you earned it.";
    if (!form.noExpiry) {
      if (!form.expiryDate) e.expiryDate = "Pick an expiry month, or mark it as no expiry.";
      else if (form.issueDate && form.expiryDate < form.issueDate)
        e.expiryDate = "Expiry can't be before the issue date.";
    }
    if (form.credentialUrl && !isValidUrl(form.credentialUrl))
      e.credentialUrl = "Enter a full link that starts with https://";
    return e;
  }, [form]);

  const show = (key: keyof FormState) => (submitted ? errors[key] : undefined);

  function addSkill(raw: string) {
    const value = raw.trim();
    if (!value) return;
    if (form.skills.some((s) => s.toLowerCase() === value.toLowerCase())) {
      setSkillDraft("");
      return;
    }
    set("skills", [...form.skills, value]);
    setSkillDraft("");
  }

  function onPickImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file (PNG, JPG or WebP).");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("That image is over 4 MB. Choose a smaller one.");
      return;
    }
    setImage({ url: URL.createObjectURL(file), name: file.name });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      toast.error("Fix the highlighted fields, then save again.");
      return;
    }
    setSaving(true);
    try {
      // TODO: replace with your real save, e.g.
      // await createCertification({ ...form, image: file });
      await new Promise((r) => setTimeout(r, 700));
      toast.success("Certification added");
      setForm(initial);
      setImage(null);
      setSubmitted(false);
    } catch {
      toast.error("Couldn't save the certification. Try again.");
    } finally {
      setSaving(false);
    }
  }

  const dateLine = form.issueDate
    ? `${formatMonth(form.issueDate)}${
        form.noExpiry ? "" : form.expiryDate ? ` to ${formatMonth(form.expiryDate)}` : ""
      }`
    : "";

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 lg:px-8">
      <Link
        href="/admin/certifications"
        className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" />
        Certifications
      </Link>

      <header className="mt-6 mb-10">
        <h1 className="text-4xl font-bold tracking-tight">Add a certification</h1>
        <p className="mt-2 max-w-prose text-muted-foreground">
          It shows on your portfolio once saved. The card on the right updates as you type.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* ---------- Form ---------- */}
        <form onSubmit={onSubmit} noValidate className="space-y-8">
          <Field label="Certification name" error={show("title")} htmlFor="title">
            <Input
              id="title"
              placeholder="AWS Certified Cloud Practitioner"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              aria-invalid={!!show("title")}
            />
          </Field>

          <Field label="Issued by" error={show("issuer")} htmlFor="issuer">
            <Input
              id="issuer"
              placeholder="Amazon Web Services"
              value={form.issuer}
              onChange={(e) => set("issuer", e.target.value)}
              aria-invalid={!!show("issuer")}
            />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Issue date" error={show("issueDate")} htmlFor="issueDate">
              <Input
                id="issueDate"
                type="month"
                value={form.issueDate}
                onChange={(e) => set("issueDate", e.target.value)}
                aria-invalid={!!show("issueDate")}
                className="font-mono"
              />
            </Field>

            <Field label="Expiry date" error={show("expiryDate")} htmlFor="expiryDate">
              <Input
                id="expiryDate"
                type="month"
                value={form.expiryDate}
                disabled={form.noExpiry}
                onChange={(e) => set("expiryDate", e.target.value)}
                aria-invalid={!!show("expiryDate")}
                className="font-mono"
              />
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={form.noExpiry}
                  onChange={(e) => {
                    set("noExpiry", e.target.checked);
                    if (e.target.checked) set("expiryDate", "");
                  }}
                  className="h-4 w-4 accent-primary"
                />
                This certification doesn&apos;t expire
              </label>
            </Field>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Credential ID" hint="Optional" htmlFor="credentialId">
              <Input
                id="credentialId"
                placeholder="ABC123-XYZ789"
                value={form.credentialId}
                onChange={(e) => set("credentialId", e.target.value)}
                className="font-mono"
              />
            </Field>

            <Field label="Verification link" hint="Optional" error={show("credentialUrl")} htmlFor="credentialUrl">
              <Input
                id="credentialUrl"
                inputMode="url"
                placeholder="https://www.credly.com/badges/..."
                value={form.credentialUrl}
                onChange={(e) => set("credentialUrl", e.target.value)}
                aria-invalid={!!show("credentialUrl")}
              />
            </Field>
          </div>

          <Field label="Skills covered" hint="Press Enter or comma after each one" htmlFor="skills">
            <div className="flex min-h-9 flex-wrap items-center gap-2 rounded-md border border-input bg-transparent px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring">
              {form.skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-full border bg-muted px-2.5 py-0.5 font-mono text-xs"
                >
                  {s}
                  <button
                    type="button"
                    aria-label={`Remove ${s}`}
                    onClick={() => set("skills", form.skills.filter((x) => x !== s))}
                    className="rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                id="skills"
                value={skillDraft}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v.endsWith(",")) addSkill(v.slice(0, -1));
                  else setSkillDraft(v);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill(skillDraft);
                  } else if (e.key === "Backspace" && !skillDraft && form.skills.length) {
                    set("skills", form.skills.slice(0, -1));
                  }
                }}
                onBlur={() => addSkill(skillDraft)}
                placeholder={form.skills.length ? "" : "Cloud computing, IAM, S3"}
                className="min-w-32 flex-1 bg-transparent px-1 py-0.5 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </Field>

          <Field label="Description" hint="Optional" htmlFor="description">
            <Textarea
              id="description"
              rows={4}
              maxLength={280}
              placeholder="What the exam covered and what you can do because of it."
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
            <p className="mt-1 text-right font-mono text-xs text-muted-foreground">
              {form.description.length}/280
            </p>
          </Field>

          <Field label="Certificate image" hint="Optional. PNG, JPG or WebP, up to 4 MB">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => onPickImage(e.target.files?.[0])}
            />
            {image ? (
              <div className="flex items-center gap-3 rounded-md border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt="" className="h-14 w-20 rounded object-cover" />
                <span className="min-w-0 flex-1 truncate font-mono text-sm">{image.name}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>
                  Replace
                </Button>
                <Button type="button" variant="ghost" size="icon" aria-label="Remove image" onClick={() => setImage(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onPickImage(e.dataTransfer.files?.[0]);
                }}
                className="flex w-full flex-col items-center gap-2 rounded-md border border-dashed px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ImagePlus className="h-6 w-6" />
                Drop an image here or click to browse
              </button>
            )}
          </Field>

          <label className="flex cursor-pointer items-start gap-3 rounded-md border p-4">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => set("featured", e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-medium">Feature on the homepage</span>
              <span className="block text-sm text-muted-foreground">
                Featured certifications appear above the rest on your portfolio.
              </span>
            </span>
          </label>

          <div className="flex items-center gap-3 border-t pt-6">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Saving" : "Save certification"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={() => {
                setForm(initial);
                setImage(null);
                setSubmitted(false);
              }}
            >
              Clear form
            </Button>
          </div>
        </form>

        {/* ---------- Live preview ---------- */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-3 font-mono text-sm text-muted-foreground">How it will look</p>

          <article className="overflow-hidden rounded-xl border bg-card">
            <div className="relative aspect-16/10 border-b bg-muted">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground/50">
                  <Award className="h-12 w-12" />
                </div>
              )}
              {form.featured && (
                <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-0.5 font-mono text-xs text-primary-foreground">
                  Featured
                </span>
              )}
            </div>

            <div className="space-y-3 p-5">
              <div>
                <h2 className={`text-lg font-semibold leading-snug ${form.title ? "" : "text-muted-foreground/60"}`}>
                  {form.title || "Certification name"}
                </h2>
                <p className={`text-sm ${form.issuer ? "text-muted-foreground" : "text-muted-foreground/60"}`}>
                  {form.issuer || "Issuer"}
                </p>
              </div>

              {dateLine && <p className="font-mono text-xs text-muted-foreground">{dateLine}</p>}

              {form.description && <p className="text-sm leading-relaxed">{form.description}</p>}

              {form.skills.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {form.skills.map((s) => (
                    <li key={s} className="rounded-full border px-2.5 py-0.5 font-mono text-xs">
                      {s}
                    </li>
                  ))}
                </ul>
              )}

              {(form.credentialId || (form.credentialUrl && isValidUrl(form.credentialUrl))) && (
                <div className="flex items-center justify-between gap-3 border-t pt-3">
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {form.credentialId && `ID ${form.credentialId}`}
                  </span>
                  {form.credentialUrl && isValidUrl(form.credentialUrl) && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm">
                      Verify <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              )}
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}

function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}