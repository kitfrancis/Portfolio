"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ExternalLink, Code, Download } from "lucide-react";

type Item = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category?: string | null;
  stack?: string[];
  liveUrl?: string | null;
  repoUrl?: string | null;
  status?: string | null;
};

const STATUS_META: Record<string, { color: string; label: string }> = {
  active: { color: "#34d399", label: "Live" },
  soon: { color: "#fbbf24", label: "Coming soon" },
  wip: { color: "#fbbf24", label: "In progress" },
  offline: { color: "#ef4444", label: "Offline" },
};

function statusMeta(status?: string | null) {
  return STATUS_META[status ?? "active"] ?? STATUS_META.active;
}

function SoonButton({ label }: { label: string }) {
  const [show, setShow] = useState(false);

  return (
    <span className="group relative inline-block">
      <Button
        type="button"
        aria-disabled="true"
        onClick={() => {
          setShow(true);
          setTimeout(() => setShow(false), 2000);
        }}
        className="cursor-not-allowed rounded-lg font-mono text-xs opacity-60"
      >
        {label} <Download className="size-3.5" />
      </Button>
      <span
        role="tooltip"
        className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border bg-popover px-2.5 py-1 font-mono text-[11px] text-popover-foreground shadow transition ${
          show ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
        }`}
      >
        Available soon
      </span>
    </span>
  );
}

function ProjectPreview({ p }: { p: Item }) {
  const src = p.imageUrl || "/images/nopp.png";
  const isMobile = p.category?.toLowerCase() === "mobile";

  if (isMobile) {
    return (
      <div className="mx-auto w-full max-w-44 self-start rounded-[2rem] border-4 bg-card p-1.5 sm:mx-0 sm:justify-self-end">
        <div className="relative overflow-hidden rounded-[1.5rem]">
          {/* Dynamic Island + front camera */}
          <div className="absolute left-1/2 top-2 z-10 flex h-4 w-14 -translate-x-1/2 items-center justify-end rounded-full bg-black pr-1.5">
            <span className="size-1.5 rounded-full bg-zinc-700 ring-1 ring-zinc-600" />
          </div>
          <img src={src} alt={`${p.title} cover`} loading="lazy" className="aspect-9/16 w-full object-cover" />
          {/* Home indicator */}
          <div className="absolute bottom-1.5 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-white/70" />
        </div>
      </div>
    );
  }

  let host = "no live site yet";
  try {
    if (p.liveUrl) host = new URL(p.liveUrl).host;
  } catch {}

  return (
    <div className="self-start overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-1.5 border-b px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 truncate rounded bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
          {host}
        </span>
      </div>
      <img src={src} alt={`${p.title} cover`} loading="lazy" className="aspect-video w-full object-cover" />
    </div>
  );
}

function ProjectLinks({ p }: { p: Item }) {
  const isMobile = p.category?.toLowerCase() === "mobile";
  const status = p.status ?? "active";

  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {status === "soon" ? (
        <SoonButton label="Download APK" />
      ) : status === "wip" ? (
        <Button disabled className="rounded-lg font-mono text-xs">In progress</Button>
      ) : status === "offline" ? (
        <Button disabled className="rounded-lg font-mono text-xs">Offline</Button>
      ) : p.liveUrl ? (
        <Button asChild className="rounded-lg font-mono text-xs">
          <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">
            {isMobile ? "Download app" : "Live site"}
            {isMobile ? <Download className="size-3.5" /> : <ExternalLink className="size-3.5" />}
          </a>
        </Button>
      ) : null}

      {p.repoUrl && (
        <Button asChild variant="outline" className="rounded-lg font-mono text-xs">
          <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">
            <Code className="size-3.5" /> Source code
          </a>
        </Button>
      )}
    </div>
  );
}

export default function ProjectAccordion({
  projects,
  showFilter = false,
  seeAllLink = false,
}: {
  projects: Item[];
  showFilter?: boolean;
  seeAllLink?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(projects[0]?.id ?? null);
  const [filter, setFilter] = useState("all");

  const categories = ["all", ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean) as string[]))];
  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div>
      {showFilter && categories.length > 2 && (
        <div className="mb-5 flex gap-2" role="group" aria-label="Filter projects">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              aria-pressed={filter === c}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                filter === c
                  ? "border-foreground bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="capitalize">{c}</span>{" "}
              <span className="opacity-60">
                {c === "all" ? projects.length : projects.filter((p) => p.category === c).length}
              </span>
            </button>
          ))}
        </div>
      )}

      <ul className="border-t">
        {visible.map((p, i) => {
          const open = openId === p.id;
          const meta = statusMeta(p.status);
          return (
            <li key={p.id} className="border-b">
              <button
                onClick={() => setOpenId(open ? null : p.id)}
                aria-expanded={open}
                aria-controls={`proj-${p.id}`}
                className="group relative grid w-full grid-cols-[2.5rem_1fr_auto_auto] items-center gap-4 px-1 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                <span
                  aria-hidden
                  className={`absolute left-0 top-0 h-px bg-cyan-500 transition-all duration-300 ${
                    open ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
                <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-lg font-bold tracking-tight sm:text-xl">
                    {p.title}
                    <span
                      role="img"
                      aria-label={meta.label}
                      title={meta.label}
                      className="ml-2 inline-block size-1.5 rounded-full align-middle"
                      style={{ backgroundColor: meta.color }}
                    />
                  </span>
                  {!open && (
                    <span className="mt-1 line-clamp-1 text-sm text-muted-foreground">{p.description}</span>
                  )}
                </span>
                {p.category ? (
                  <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] capitalize text-cyan-600 dark:text-cyan-400">
                    {p.category}
                  </span>
                ) : (
                  <span aria-hidden />
                )}
                <span
                  aria-hidden
                  className={`w-5 text-center font-mono text-2xl text-muted-foreground transition-transform duration-300 ${
                    open ? "rotate-45 text-cyan-500" : ""
                  }`}
                >
                  +
                </span>
              </button>

              <div
                id={`proj-${p.id}`}
                className={`grid transition-all duration-300 ease-in-out ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-5 pb-7 pl-0 sm:grid-cols-[1fr_16rem] sm:pl-14">
                    <div>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{p.description}</p>

                      {p.stack && p.stack.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
                          {p.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground transition hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <ProjectLinks p={p} />
                    </div>

                    <ProjectPreview p={p} />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {seeAllLink && (
        <Link
          href="/projects"
          className="mt-6 inline-flex rounded-lg border px-4 py-2 font-mono text-xs text-muted-foreground transition hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          See all projects
        </Link>
      )}
    </div>
  );
}