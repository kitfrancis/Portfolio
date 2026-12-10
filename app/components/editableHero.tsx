"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "@/lib/auth-client";
import { sortExperience } from "@/lib/SortExperience";
import NextImage from "next/image";
import { Button } from "@/components/ui/button";
import { PortfolioStyleToggle } from "@/components/ui/theme-provider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Pencil, Camera, X } from "lucide-react";

type Project = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  stack?: string[];
  liveUrl?: string | null;
  repoUrl?: string | null;
  status?: string | null;
};

type Stack = { id: string; name: string };

type ExperienceItem = {
  id: string;
  type: string;
  title: string;
  org: string;
  years: string;
  current: boolean;
  summary: string;
  highlights: string[];
  stack: string[];
};

type EducationItem = {
  id: string;
  level: string;
  levelClass: string;
  school: string;
  program: string;
  years: string;
  address: string;
  description: string;
  expandLabel: string;
  expandItems: string[];
  sortOrder: number;
};

type CertificationItem = {
  id: string;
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

const emptyProject = {
  title: "",
  description: "",
  imageUrl: "",
  category: "web",
  stackText: "",
  liveUrl: "",
  repoUrl: "",
  status: "active",
};

const emptyExperience = {
  type: "",
  title: "",
  org: "",
  years: "",
  current: false,
  summary: "",
  highlightsText: "",
  stackText: "",
};

const emptyEducation = {
  level: "College",
  school: "",
  program: "",
  years: "",
  address: "",
  description: "",
  expandLabel: "",
  expandItemsText: "",
};

const emptyCertification = {
  title: "",
  issuer: "",
  issueDate: "",
  expiryDate: "",
  credentialId: "",
  credentialUrl: "",
  description: "",
  skillsText: "",
  imageUrl: "",
  featured: false,
};

// Shared look for every input in the edit dialog
const field =
  "w-full min-w-0 rounded-lg border bg-background px-3 py-2 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-cyan-500";
const labelClass = "font-mono text-xs text-muted-foreground";
const chipClass =
  "flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 font-mono text-xs text-muted-foreground";

// Only keep real items that have an id, and drop duplicates
function cleanList<T extends { id?: string }>(value: unknown): T[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return (value as T[]).filter((item) => {
    if (!item || !item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

async function getJson(url: string) {
  try {
    const res = await fetch(url);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// Resize + compress an image file to a small JPEG data URL
function compressImage(file: File, maxWidth = 1200, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image failed"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas failed"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function EditableHero({
  bio,
  name: initialName,
  availability: initialAvailability,
  tagline: initialTagline,
}: {
  bio: string;
  name: string;
  tagline: string;
  availability: string;
}) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectFileRef = useRef<HTMLInputElement>(null);
  const certificationFileRef = useRef<HTMLInputElement>(null);
  const projectFormRef = useRef<HTMLParagraphElement>(null);

  const [bioText, setBioText] = useState(bio);
  const [name, setName] = useState(initialName);
  const [availability, setAvailability] = useState(initialAvailability);
  const [tagline, setTagline] = useState(initialTagline);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);

  const [frontendStacks, setFrontendStacks] = useState<Stack[]>([]);
  const [backendStacks, setBackendStacks] = useState<Stack[]>([]);
  const [tools, setTools] = useState<Stack[]>([]);
  const [newFrontend, setNewFrontend] = useState("");
  const [newBackend, setNewBackend] = useState("");
  const [newTool, setNewTool] = useState("");

  const [projects, setProjects] = useState<Project[]>([]);
  const [newProject, setNewProject] = useState(emptyProject);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [savingProject, setSavingProject] = useState(false);

  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [expForm, setExpForm] = useState(emptyExperience);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [savingExp, setSavingExp] = useState(false);

  const [education, setEducation] = useState<EducationItem[]>([]);
  const [educationForm, setEducationForm] = useState(emptyEducation);
  const [editingEducationId, setEditingEducationId] = useState<string | null>(null);
  const [savingEducation, setSavingEducation] = useState(false);

  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [certificationForm, setCertificationForm] = useState(emptyCertification);
  const [editingCertificationId, setEditingCertificationId] = useState<string | null>(null);
  const [savingCertification, setSavingCertification] = useState(false);
  

  

  useEffect(() => {
    setBioText(bio);
    setName(initialName);
    setAvailability(initialAvailability);
    setTagline(initialTagline);
  }, [bio, initialName, initialAvailability]);

  useEffect(() => {
    if (!open || !session) return;
    fetchAll();
  }, [open, session]);

  const fetchAll = async () => {
    const [fe, be, toolItems, proj, bioData, exp, edu, certs] = await Promise.all([
      getJson("/api/frontend-stack"),
      getJson("/api/backend-stack"),
      getJson("/api/tools"),
      getJson("/api/projects"),
      getJson("/api/bio"),
      getJson("/api/experience"),
      getJson("/api/education"),
      getJson("/api/certifications"),
    ]);
    setFrontendStacks(cleanList<Stack>(fe));
    setBackendStacks(cleanList<Stack>(be));
    setTools(cleanList<Stack>(toolItems));
    setProjects(cleanList<Project>(proj));
    setExperiences(sortExperience(cleanList<ExperienceItem>(exp)));
    setEducation(cleanList<EducationItem>(edu).sort((a, b) => a.sortOrder - b.sortOrder));
    setCertifications(cleanList<CertificationItem>(certs));
    if (bioData && !bioData.error) {
      setBioText(bioData.bio || "");
      setName(bioData.name || "");
      setTagline(bioData.tagline || "");
      setAvailability(bioData.availability || "");
      setSeoTitle(bioData.seoTitle || "");
      setSeoDescription(bioData.seoDescription || "");
      setOgTitle(bioData.ogTitle || "");
      setOgDescription(bioData.ogDescription || "");
      setImageUrl(bioData.imageUrl || "");
      setImagePreview(bioData.imageUrl || "");
    }
  };

  // Profile photo is now compressed too, so it never gets stored as a huge string
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    try {
      const dataUrl = await compressImage(file, 900);
      setImageUrl(dataUrl);
      setImagePreview(dataUrl);
    } catch {
      toast.error("Could not read that image");
    }
  };

  const handleProjectFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    try {
      const dataUrl = await compressImage(file);
      setNewProject((p) => ({ ...p, imageUrl: dataUrl }));
    } catch {
      toast.error("Could not read that image");
    }
  };

  const saveBio = async () => {
    try {
      const res = await fetch("/api/bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio: bioText,
          availability,
          tagline,
          imageUrl,
          seoTitle,
          seoDescription,
          ogTitle,
          ogDescription,
        }),
      });
      if (!res.ok) {
        const result = await res.json().catch(() => null);
        toast.error(result?.error || `Failed to save bio (${res.status})`);
        return;
      }
      toast.success("Bio saved!");
      window.dispatchEvent(new Event("bio-updated"));
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Could not reach the server. Check your connection and try again.");
    }
  };

  const saveImage = async () => {
    if (!imageUrl) {
      toast.error("Please select an image first");
      return;
    }
    setUploading(true);
    try {
      const res = await fetch("/api/bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio: bioText,
          availability,
          tagline,
          imageUrl,
          seoTitle,
          seoDescription,
          ogTitle,
          ogDescription,
        }),
      });
      if (!res.ok) throw new Error("save failed");
      toast.success("Profile picture updated!");
      router.refresh();
    } catch {
      toast.error("Failed to save image");
    } finally {
      setUploading(false);
    }
  };

  const addFrontend = async () => {
    if (!newFrontend.trim()) return;
    const res = await fetch("/api/frontend-stack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newFrontend }),
    });
    const created = await res.json().catch(() => null);
    if (!res.ok || !created?.id) {
      toast.error("Failed to add frontend stack");
      return;
    }
    setFrontendStacks((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
    setNewFrontend("");
    toast.success("Frontend stack added!");
    router.refresh();
  };

  const deleteFrontend = async (id: string) => {
    await fetch(`/api/frontend-stack/${id}`, { method: "DELETE" });
    setFrontendStacks((prev) => prev.filter((s) => s.id !== id));
    await fetchAll();
    toast.success("Deleted!");
    router.refresh();
  };

  const addBackend = async () => {
    if (!newBackend.trim()) return;
    const res = await fetch("/api/backend-stack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newBackend }),
    });
    const created = await res.json().catch(() => null);
    if (!res.ok || !created?.id) {
      toast.error("Failed to add backend stack");
      return;
    }
    setBackendStacks((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
    setNewBackend("");
    toast.success("Backend stack added!");
    router.refresh();
  };

  const deleteBackend = async (id: string) => {
    await fetch(`/api/backend-stack/${id}`, { method: "DELETE" });
    setBackendStacks((prev) => prev.filter((s) => s.id !== id));
    await fetchAll();
    toast.success("Deleted!");
    router.refresh();
  };

  const addTool = async () => {
    if (!newTool.trim()) return;
    const res = await fetch("/api/tools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newTool }),
    });
    const created = await res.json().catch(() => null);
    if (!res.ok || !created?.id) {
      toast.error(created?.error || "Failed to add tool");
      return;
    }
    setTools((prev) => [created, ...prev.filter((tool) => tool.id !== created.id)]);
    setNewTool("");
    toast.success("Tool added!");
    router.refresh();
  };

  const deleteTool = async (id: string) => {
    await fetch(`/api/tools/${id}`, { method: "DELETE" });
    setTools((prev) => prev.filter((tool) => tool.id !== id));
    await fetchAll();
    toast.success("Deleted!");
    router.refresh();
  };

  const resetProjectForm = () => {
      const resetProjectForm = () => {
    setNewProject(emptyProject);
    setEditingProjectId(null);
  };
    setEditingProjectId(null);
  };

  const startEditProject = (p: Project) => {
    setEditingProjectId(p.id);
    setNewProject({
      title: p.title,
      description: p.description || "",
      imageUrl: p.imageUrl || "",
      category: p.category || "web",
      stackText: (p.stack ?? []).join(", "),
      liveUrl: p.liveUrl || "",
      repoUrl: p.repoUrl || "",
      status: p.status || "active",
    });
    // Form sits above the list, so bring it into view
    requestAnimationFrame(() =>
      projectFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  const saveProject = async () => {
    if (!newProject.title.trim()) {
      toast.error("Project title is required");
      return;
    }
    if (!newProject.imageUrl) {
      toast.error("Please choose a project image");
      return;
    }
    setSavingProject(true);
    try {
      const editing = editingProjectId;
      const res = await fetch(editing ? `/api/projects/${editing}` : "/api/projects", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newProject.title,
          description: newProject.description,
          imageUrl: newProject.imageUrl,
          category: newProject.category,
          stack: newProject.stackText.split(",").map((t) => t.trim()).filter(Boolean),
          liveUrl: newProject.liveUrl.trim || null,
          repoUrl: newProject.repoUrl.trim || null,
          status: newProject.status || "active",
        }),
      });
      const saved = await res.json().catch(() => null);
      if (!res.ok || !saved?.id) {
        toast.error(saved?.error || "Failed to save project");
        return;
      }
      setProjects((prev) =>
        editing
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev.filter((p) => p.id !== saved.id)]
      );
      resetProjectForm();
      toast.success(editing ? "Project updated!" : "Project added!");
      if (editing) setOpen(false); // close the modal after saving an edit
      router.refresh();
    } catch {
      toast.error("Failed to save project");
    } finally {
      setSavingProject(false);
    }
  };

  const deleteProject = async (id: string) => {
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (editingProjectId === id) resetProjectForm();
    await fetchAll();
    toast.success("Project deleted!");
    router.refresh();
  };

  const resetExpForm = () => {
    setExpForm(emptyExperience);
    setEditingExpId(null);
  };

  const startEditExperience = (item: ExperienceItem) => {
    setEditingExpId(item.id);
    setExpForm({
      type: item.type,
      title: item.title,
      org: item.org,
      years: item.years,
      current: item.current,
      summary: item.summary,
      highlightsText: item.highlights.join("\n"),
      stackText: item.stack.join(", "),
    });
  };

  const saveExperience = async () => {
    if (!expForm.title.trim() || !expForm.org.trim() || !expForm.years.trim()) {
      toast.error("Title, organization and years are required");
      return;
    }
    setSavingExp(true);
    try {
      const payload = {
        type: expForm.type,
        title: expForm.title,
        org: expForm.org,
        years: expForm.years,
        current: expForm.current,
        summary: expForm.summary,
        highlights: expForm.highlightsText.split("\n").map((h) => h.trim()).filter(Boolean),
        stack: expForm.stackText.split(",").map((t) => t.trim()).filter(Boolean),
      };
      const editing = editingExpId;
      const res = await fetch(editing ? `/api/experience/${editing}` : "/api/experience", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const saved = await res.json().catch(() => null);
      if (!res.ok || !saved?.id) {
        toast.error(saved?.error || "Failed to save experience");
        return;
      }
      setExperiences((prev) =>
        sortExperience(
          editing
            ? prev.map((x) => (x.id === saved.id ? saved : x))
            : [saved, ...prev.filter((x) => x.id !== saved.id)]
        )
      );
      resetExpForm();
      toast.success(editing ? "Experience updated!" : "Experience added!");
      if (editing) setOpen(false);
      router.refresh();
    } catch {
      toast.error("Failed to save experience");
    } finally {
      setSavingExp(false);
    }
  };

  const deleteExperience = async (id: string) => {
    const res = await fetch(`/api/experience/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete experience");
      return;
    }
    setExperiences((prev) => prev.filter((x) => x.id !== id));
    if (editingExpId === id) resetExpForm();
    toast.success("Experience deleted!");
    router.refresh();
  };

  const resetEducationForm = () => {
    setEducationForm(emptyEducation);
    setEditingEducationId(null);
  };

  const startEditEducation = (item: EducationItem) => {
    setEditingEducationId(item.id);
    setEducationForm({
      level: item.level,
      school: item.school,
      program: item.program,
      years: item.years,
      address: item.address || "",
      description: item.description,
      expandLabel: item.expandLabel || "",
      expandItemsText: (item.expandItems ?? []).join("\n"),
    });
  };

  const saveEducation = async () => {
    if (!educationForm.level.trim() || !educationForm.school.trim() || !educationForm.program.trim() || !educationForm.years.trim()) {
      toast.error("Level, school, program and years are required");
      return;
    }
    setSavingEducation(true);
    try {
      const editing = editingEducationId;
      const payload = {
        level: educationForm.level,
        school: educationForm.school,
        program: educationForm.program,
        years: educationForm.years,
        address: educationForm.address,
        description: educationForm.description,
        expandLabel: educationForm.expandLabel,
        expandItems: educationForm.expandItemsText.split("\n").map((item) => item.trim()).filter(Boolean),
        sortOrder: editing
          ? education.find((item) => item.id === editing)?.sortOrder ?? 0
          : education.length,
      };
      const res = await fetch(editing ? `/api/education/${editing}` : "/api/education", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const saved = await res.json().catch(() => null);
      if (!res.ok || !saved?.id) {
        toast.error(saved?.error || "Failed to save education");
        return;
      }
      setEducation((prev) =>
        (editing
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev.filter((item) => item.id !== saved.id)]
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      resetEducationForm();
      toast.success(editing ? "Academic journey updated!" : "Academic journey entry added!");
      if (editing) setOpen(false);
      router.refresh();
    } catch {
      toast.error("Failed to save education");
    } finally {
      setSavingEducation(false);
    }
  };

  const deleteEducation = async (id: string) => {
    const res = await fetch(`/api/education/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete education");
      return;
    }
    setEducation((prev) => prev.filter((item) => item.id !== id));
    if (editingEducationId === id) resetEducationForm();
    toast.success("Education deleted!");
    router.refresh();
  };

  const resetCertificationForm = () => {
    setCertificationForm(emptyCertification);
    setEditingCertificationId(null);
  };

  const startEditCertification = (item: CertificationItem) => {
    setEditingCertificationId(item.id);
    setCertificationForm({
      title: item.title,
      issuer: item.issuer,
      issueDate: item.issueDate,
      expiryDate: item.expiryDate || "",
      credentialId: item.credentialId || "",
      credentialUrl: item.credentialUrl || "",
      description: item.description || "",
      skillsText: item.skills.join(", "),
      imageUrl: item.imageUrl || "",
      featured: item.featured,
    });
  };

  const handleCertificationFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Certificate image must be under 5MB");
      return;
    }
    try {
      const imageUrl = await compressImage(file);
      setCertificationForm((form) => ({ ...form, imageUrl }));
    } catch {
      toast.error("Could not read that certificate image");
    }
  };

  const saveCertification = async () => {
    const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
    if (
      !certificationForm.title.trim() ||
      !certificationForm.issuer.trim() ||
      !monthPattern.test(certificationForm.issueDate)
    ) {
      toast.error("Title, issuer and a valid issue month are required");
      return;
    }
    if (certificationForm.expiryDate && !monthPattern.test(certificationForm.expiryDate)) {
      toast.error("Expiry month must use YYYY-MM format");
      return;
    }
    if (
      certificationForm.expiryDate &&
      certificationForm.expiryDate < certificationForm.issueDate
    ) {
      toast.error("Expiry month cannot be before the issue month");
      return;
    }

    setSavingCertification(true);
    try {
      const editing = editingCertificationId;
      const res = await fetch(
        editing ? `/api/certifications/${editing}` : "/api/certifications",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: certificationForm.title,
            issuer: certificationForm.issuer,
            issueDate: certificationForm.issueDate,
            expiryDate: certificationForm.expiryDate,
            credentialId: certificationForm.credentialId,
            credentialUrl: certificationForm.credentialUrl,
            description: certificationForm.description,
            skills: certificationForm.skillsText.split(",").map((skill) => skill.trim()).filter(Boolean),
            imageUrl: certificationForm.imageUrl,
            featured: certificationForm.featured,
          }),
        }
      );
      const saved = await res.json().catch(() => null);
      if (!res.ok || !saved?.id) {
        toast.error(saved?.error || "Failed to save certification");
        return;
      }
      setCertifications((prev) =>
        (editing
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev.filter((item) => item.id !== saved.id)]
        ).sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      );
      resetCertificationForm();
      toast.success(editing ? "Certification updated!" : "Certification added!");
      if (editing) setOpen(false);
      router.refresh();
    } catch {
      toast.error("Failed to save certification");
    } finally {
      setSavingCertification(false);
    }
  };

  const deleteCertification = async (id: string) => {
    const res = await fetch(`/api/certifications/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete certification");
      return;
    }
    setCertifications((prev) => prev.filter((item) => item.id !== id));
    if (editingCertificationId === id) resetCertificationForm();
    toast.success("Certification deleted!");
    router.refresh();
  };

  return (
    <>
      <div>
        <h1 className="text-4xl font-extrabold tracking-tighter sm:text-6xl">Hi, I’m {name}</h1>
        <p className="max-w-xl py-5 text-base leading-relaxed text-muted-foreground sm:text-lg">{bioText}</p>
      </div>

      {session && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="fixed right-4 top-20 z-50 rounded-full"
              size="icon"
              variant="outline"
              aria-label="Edit portfolio"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </DialogTrigger>
         <DialogContent className="top-[8dvh] translate-y-0 flex max-h-[84dvh] w-[calc(100%-2rem)] max-w-md flex-col gap-0 overflow-hidden p-0 lg:max-w-lg">
            <Tabs defaultValue="bio" className="flex min-h-0 min-w-0 flex-1 flex-col">
              {/* Fixed header: title + X + sideways tabs */}
              <div className="shrink-0 border-b bg-background px-4 pt-4 sm:px-6 sm:pt-6">
                <DialogHeader className="pr-8">
                  <DialogTitle className="font-mono text-sm">Edit portfolio</DialogTitle>
                </DialogHeader>

                {/* Tabs scroll sideways on small screens instead of widening the dialog */}
                <div className="mt-3 overflow-x-auto overscroll-x-contain pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <TabsList className="inline-flex h-auto w-max min-w-full justify-start gap-1">
                    <TabsTrigger value="bio" className="shrink-0">Bio</TabsTrigger>
                    <TabsTrigger value="appearance" className="shrink-0">Appearance</TabsTrigger>
                    <TabsTrigger value="image" className="shrink-0">Image</TabsTrigger>
                    <TabsTrigger value="stack" className="shrink-0">Tech stack</TabsTrigger>
                    <TabsTrigger value="projects" className="shrink-0">Projects</TabsTrigger>
                    <TabsTrigger value="education" className="shrink-0">Academic journey</TabsTrigger>
                    <TabsTrigger value="experience" className="shrink-0">Experience</TabsTrigger>
                    <TabsTrigger value="certifications" className="shrink-0">Certificates</TabsTrigger>
                  </TabsList>
                </div>
              </div>

              {/* Only this part scrolls */}
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <TabsContent value="appearance" className="mt-0 flex min-w-0 flex-col gap-3">
                  <div>
                    <p className={labelClass}>Portfolio theme</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Choose the public design style for your portfolio.
                    </p>
                  </div>
                  <PortfolioStyleToggle />
                </TabsContent>

                {/* Bio Tab */}
                <TabsContent value="bio" className="mt-0 flex min-w-0 flex-col gap-3">
                  <label htmlFor="e-availability" className={labelClass}>Availability line</label>
                  <input
                    id="e-availability"
                    className={field}
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    placeholder="Available for internships & collabs • Antique, PH"
                  />
                  <label htmlFor="e-name" className={labelClass}>Name</label>
                  <input id="e-name" className={field} value={name} onChange={(e) => setName(e.target.value)} />
                  <label htmlFor="e-Tagline" className={labelClass}>Tagline</label>
                  <input
                    id="e-Tagline"
                    className={field}
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Full-Stack Developer"
                  />
                  <label htmlFor="e-bio" className={labelClass}>Bio</label>
                  <textarea
                    id="e-bio"
                    className={`${field} h-32 resize-none`}
                    value={bioText}
                    onChange={(e) => setBioText(e.target.value)}
                  />
                  <hr />
                  <p className={labelClass}>Search metadata</p>
                  <label htmlFor="seo-title" className={labelClass}>Browser title</label>
                  <input
                    id="seo-title"
                    className={field}
                    placeholder="Kit Francis Besa | Full-Stack Developer"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                  />
                  <label htmlFor="seo-description" className={labelClass}>Search description</label>
                  <textarea
                    id="seo-description"
                    className={`${field} h-20 resize-none`}
                    placeholder="Short description shown in search results"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                  />
                  <label htmlFor="og-title" className={labelClass}>Social share title</label>
                  <input
                    id="og-title"
                    className={field}
                    placeholder="Kit Francis Besa | Full-Stack Developer"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                  />
                  <label htmlFor="og-description" className={labelClass}>Social share description</label>
                  <textarea
                    id="og-description"
                    className={`${field} h-20 resize-none`}
                    placeholder="Description used by Facebook, Discord and other social sites"
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                  />
                  <Button onClick={saveBio}>Save bio</Button>
                </TabsContent>

                {/* Image Tab */}
                <TabsContent value="image" className="mt-0 flex min-w-0 flex-col gap-4">
                  <div className="flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Choose a profile picture"
                      className="group relative h-32 w-32 overflow-hidden rounded-full border-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                    >
                      <img
                        src={imagePreview || "/images/nopp.png"}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        <Camera className="h-5 w-5" />
                        <span className="text-xs font-medium">Change</span>
                      </span>
                    </button>
                    <p className="text-center font-mono text-xs text-muted-foreground">
                      Click the photo to upload · Max 5MB · JPG, PNG, WEBP
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <Button onClick={saveImage} disabled={uploading}>
                    {uploading ? "Saving..." : "Save profile picture"}
                  </Button>
                </TabsContent>

                {/* Stack Tab */}
                <TabsContent value="stack" className="mt-0 flex min-w-0 flex-col gap-6">
                  <div>
                    <p className={`${labelClass} mb-2`}>Frontend</p>
                    <div className="mb-3 flex gap-2">
                      <input
                        className={`${field} flex-1`}
                        placeholder="e.g. React"
                        aria-label="New frontend skill"
                        value={newFrontend}
                        onChange={(e) => setNewFrontend(e.target.value)}
                      />
                      <Button onClick={addFrontend} className="shrink-0">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {frontendStacks.map((s) => (
                        <span key={s.id} className={chipClass}>
                          {s.name}
                          <button
                            onClick={() => deleteFrontend(s.id)}
                            aria-label={`Remove ${s.name}`}
                            className="text-red-500 transition hover:text-red-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className={`${labelClass} mb-2`}>Backend & database</p>
                    <div className="mb-3 flex gap-2">
                      <input
                        className={`${field} flex-1`}
                        placeholder="e.g. Node.js"
                        aria-label="New backend skill"
                        value={newBackend}
                        onChange={(e) => setNewBackend(e.target.value)}
                      />
                      <Button onClick={addBackend} className="shrink-0">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {backendStacks.map((s) => (
                        <span key={s.id} className={chipClass}>
                          {s.name}
                          <button
                            onClick={() => deleteBackend(s.id)}
                            aria-label={`Remove ${s.name}`}
                            className="text-red-500 transition hover:text-red-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className={`${labelClass} mb-2`}>Tools</p>
                    <div className="mb-3 flex gap-2">
                      <input
                        className={`${field} flex-1`}
                        placeholder="e.g. Docker"
                        aria-label="New tool"
                        value={newTool}
                        onChange={(e) => setNewTool(e.target.value)}
                      />
                      <Button onClick={addTool} className="shrink-0">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tools.map((tool) => (
                        <span key={tool.id} className={chipClass}>
                          {tool.name}
                          <button
                            onClick={() => deleteTool(tool.id)}
                            aria-label={`Remove ${tool.name}`}
                            className="text-red-500 transition hover:text-red-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Projects Tab */}
                <TabsContent value="projects" className="mt-0 flex min-w-0 flex-col gap-4">
                  <p ref={projectFormRef} className={`${labelClass} scroll-mt-2`}>
                    {editingProjectId ? "Edit project" : "Add new project"}
                  </p>
                  <input
                    className={field}
                    placeholder="Title"
                    aria-label="Project title"
                    value={newProject.title}
                    onChange={(e) => setNewProject((p) => ({ ...p, title: e.target.value }))}
                  />
                  <textarea
                    className={`${field} h-20 resize-none`}
                    placeholder="Description"
                    aria-label="Project description"
                    value={newProject.description}
                    onChange={(e) => setNewProject((p) => ({ ...p, description: e.target.value }))}
                  />
                  <input
                    className={field}
                    placeholder="Technologies used, comma separated (e.g. Next.js, Prisma, Tailwind CSS)"
                    aria-label="Technologies used"
                    value={newProject.stackText}
                    onChange={(e) => setNewProject((p) => ({ ...p, stackText: e.target.value }))}
                  />

                  <div className="flex flex-col gap-2">
                    <span className={labelClass}>Project image</span>
                    <button
                      type="button"
                      onClick={() => projectFileRef.current?.click()}
                      aria-label="Choose a project image"
                      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-dashed bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                    >
                      {newProject.imageUrl ? (
                        <>
                          <img src={newProject.imageUrl} alt="Project preview" className="h-full w-full object-cover" />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                            Change image
                          </span>
                        </>
                      ) : (
                        <span className="px-3 text-center font-mono text-xs text-muted-foreground">
                          Click to choose an image · Max 5MB · JPG, PNG, WEBP
                        </span>
                      )}
                    </button>
                    <input
                      ref={projectFileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleProjectFileChange}
                    />
                  </div>

                  <select
                    className={field}
                    aria-label="Project category"
                    value={newProject.category}
                    onChange={(e) => setNewProject((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option value="web">Web</option>
                    <option value="mobile">Mobile</option>
                    <option value="other">Other</option>
                  </select>
                  <div className="flex gap-2">
                                      <input
                    className={field}
                    type="url"
                    placeholder="Live site or APK link (optional)"
                    aria-label="Live site or APK link"
                    value={newProject.liveUrl}
                    onChange={(e) => setNewProject((p) => ({ ...p, liveUrl: e.target.value }))}
                  />
                  <input
                    className={field}
                    type="url"
                    placeholder="Source code link (optional)"
                    aria-label="Source code link"
                    value={newProject.repoUrl}
                    onChange={(e) => setNewProject((p) => ({ ...p, repoUrl: e.target.value }))}
                  />
                  <select
                    className={field}
                    aria-label="Project status"
                    value={newProject.status}
                    onChange={(e) => setNewProject((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="active">Active (show button)</option>
                    <option value="soon">Available soon</option>
                    <option value="wip">In progress</option>
                    <option value="offline">Offline</option>
                  </select>
                    <Button onClick={saveProject} disabled={savingProject} className="flex-1">
                      {savingProject ? "Saving..." : editingProjectId ? "Save changes" : "Add project"}
                    </Button>
                    {editingProjectId && (
                      <Button variant="outline" onClick={resetProjectForm}>
                        Cancel
                      </Button>
                    )}
                  </div>

                  <hr />
                  <p className={labelClass}>Existing projects</p>
                  <div className="flex flex-col gap-2">
                    {projects.map((p) => (
                      <div
                        key={p.id}
                        className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
                          editingProjectId === p.id ? "border-cyan-500" : ""
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          {p.title}
                          {p.stack && p.stack.length > 0 && (
                            <span className="ml-2 font-mono text-xs text-muted-foreground">{p.stack.join(", ")}</span>
                          )}
                        </span>
                        <span className="flex shrink-0 gap-3">
                          <button
                            onClick={() => startEditProject(p)}
                            className="font-mono text-xs text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteProject(p.id)}
                            className="font-mono text-xs text-red-500 transition hover:text-red-400"
                          >
                            Delete
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* Academic Journey Tab */}
                <TabsContent value="education" className="mt-0 flex min-w-0 flex-col gap-4">
                  <p className={labelClass}>{editingEducationId ? "Edit education" : "Add education"}</p>

                  <select
                    className={field}
                    aria-label="Education level"
                    value={educationForm.level}
                    onChange={(e) => setEducationForm((f) => ({ ...f, level: e.target.value }))}
                  >
                    <option value="College">College</option>
                    <option value="Senior High School">Senior High School</option>
                    <option value="Junior High School">Junior High School</option>
                    <option value="Elementary">Elementary</option>
                    <option value="Other">Other</option>
                  </select>
                  <input
                    className={field}
                    placeholder="School"
                    aria-label="School"
                    value={educationForm.school}
                    onChange={(e) => setEducationForm((f) => ({ ...f, school: e.target.value }))}
                  />
                  <input
                    className={field}
                    placeholder="Program or course"
                    aria-label="Program or course"
                    value={educationForm.program}
                    onChange={(e) => setEducationForm((f) => ({ ...f, program: e.target.value }))}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={field}
                      placeholder="Years (e.g. 2022 — Present)"
                      aria-label="Education years"
                      value={educationForm.years}
                      onChange={(e) => setEducationForm((f) => ({ ...f, years: e.target.value }))}
                    />
                    <input
                      className={field}
                      placeholder="Address"
                      aria-label="School address"
                      value={educationForm.address}
                      onChange={(e) => setEducationForm((f) => ({ ...f, address: e.target.value }))}
                    />
                  </div>
                  <textarea
                    className={`${field} h-24 resize-none`}
                    placeholder="Description"
                    aria-label="Education description"
                    value={educationForm.description}
                    onChange={(e) => setEducationForm((f) => ({ ...f, description: e.target.value }))}
                  />
                  <input
                    className={field}
                    placeholder="Expandable section label (optional)"
                    aria-label="Expandable section label"
                    value={educationForm.expandLabel}
                    onChange={(e) => setEducationForm((f) => ({ ...f, expandLabel: e.target.value }))}
                  />
                  <textarea
                    className={`${field} h-24 resize-none`}
                    placeholder="Expandable items (one per line)"
                    aria-label="Expandable items"
                    value={educationForm.expandItemsText}
                    onChange={(e) => setEducationForm((f) => ({ ...f, expandItemsText: e.target.value }))}
                  />

                  <div className="flex gap-2">
                    <Button onClick={saveEducation} disabled={savingEducation} className="flex-1">
                      {savingEducation ? "Saving..." : editingEducationId ? "Save changes" : "Add education"}
                    </Button>
                    {editingEducationId && (
                      <Button variant="outline" onClick={resetEducationForm}>
                        Cancel
                      </Button>
                    )}
                  </div>

                  <hr />
                  <p className={labelClass}>Academic journey entries</p>
                  <div className="flex flex-col gap-2">
                    {education.length === 0 && (
                      <p className="text-sm text-muted-foreground">Nothing added yet.</p>
                    )}
                    {education.map((item) => (
                      <div
                        key={item.id}
                        className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
                          editingEducationId === item.id ? "border-cyan-500" : ""
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          {item.school}
                          <span className="ml-2 font-mono text-xs text-muted-foreground">{item.years}</span>
                        </span>
                        <span className="flex shrink-0 gap-3">
                          <button
                            onClick={() => startEditEducation(item)}
                            className="font-mono text-xs text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteEducation(item.id)}
                            className="font-mono text-xs text-red-500 transition hover:text-red-400"
                          >
                            Delete
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* Certificates Tab */}
                <TabsContent value="certifications" className="mt-0 flex min-w-0 flex-col gap-4">
                  <p className={labelClass}>
                    {editingCertificationId ? "Edit certificate" : "Add certificate"}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={field}
                      placeholder="Certificate title"
                      aria-label="Certificate title"
                      value={certificationForm.title}
                      onChange={(e) => setCertificationForm((form) => ({ ...form, title: e.target.value }))}
                    />
                    <input
                      className={field}
                      placeholder="Issuing organization"
                      aria-label="Issuing organization"
                      value={certificationForm.issuer}
                      onChange={(e) => setCertificationForm((form) => ({ ...form, issuer: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={`${labelClass} flex flex-col gap-2`}>
                      Issue month
                      <input
                        type="month"
                        className={field}
                        aria-label="Issue month"
                        value={certificationForm.issueDate}
                        onChange={(e) => setCertificationForm((form) => ({ ...form, issueDate: e.target.value }))}
                      />
                    </label>
                    <label className={`${labelClass} flex flex-col gap-2`}>
                      Expiry month (optional)
                      <input
                        type="month"
                        className={field}
                        aria-label="Expiry month"
                        value={certificationForm.expiryDate}
                        onChange={(e) => setCertificationForm((form) => ({ ...form, expiryDate: e.target.value }))}
                      />
                    </label>
                  </div>
                  <input
                    className={field}
                    placeholder="Credential ID (optional)"
                    aria-label="Credential ID"
                    value={certificationForm.credentialId}
                    onChange={(e) => setCertificationForm((form) => ({ ...form, credentialId: e.target.value }))}
                  />
                  <input
                    className={field}
                    type="url"
                    placeholder="Credential verification URL (optional)"
                    aria-label="Credential verification URL"
                    value={certificationForm.credentialUrl}
                    onChange={(e) => setCertificationForm((form) => ({ ...form, credentialUrl: e.target.value }))}
                  />
                  <textarea
                    className={`${field} h-20 resize-none`}
                    placeholder="Description (optional)"
                    aria-label="Certificate description"
                    value={certificationForm.description}
                    onChange={(e) => setCertificationForm((form) => ({ ...form, description: e.target.value }))}
                  />
                  <input
                    className={field}
                    placeholder="Skills, comma separated (optional)"
                    aria-label="Certificate skills"
                    value={certificationForm.skillsText}
                    onChange={(e) => setCertificationForm((form) => ({ ...form, skillsText: e.target.value }))}
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={certificationForm.featured}
                      onChange={(e) => setCertificationForm((form) => ({ ...form, featured: e.target.checked }))}
                    />
                    Feature this certificate
                  </label>

                  <div className="flex flex-col gap-2">
                    <span className={labelClass}>Certificate image (optional)</span>
                    {certificationForm.imageUrl && (
                      <div className="relative aspect-video overflow-hidden rounded-lg border">
                        <NextImage
                          src={certificationForm.imageUrl}
                          alt="Certificate preview"
                          fill
                          sizes="(max-width: 640px) 100vw, 440px"
                          unoptimized
                          className="object-contain"
                        />
                      </div>
                    )}
                    <input
                      ref={certificationFileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleCertificationFileChange}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => certificationFileRef.current?.click()}
                      >
                        {certificationForm.imageUrl ? "Change image" : "Choose image"}
                      </Button>
                      {certificationForm.imageUrl && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setCertificationForm((form) => ({ ...form, imageUrl: "" }))}
                        >
                          Remove image
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">JPG, PNG or WEBP · Max 5MB</p>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={saveCertification} disabled={savingCertification} className="flex-1">
                      {savingCertification
                        ? "Saving..."
                        : editingCertificationId
                          ? "Save changes"
                          : "Add certificate"}
                    </Button>
                    {editingCertificationId && (
                      <Button variant="outline" onClick={resetCertificationForm}>
                        Cancel
                      </Button>
                    )}
                  </div>

                  <hr />
                  <p className={labelClass}>Existing certificates</p>
                  <div className="flex flex-col gap-2">
                    {certifications.length === 0 && (
                      <p className="text-sm text-muted-foreground">No certificates added yet.</p>
                    )}
                    {certifications.map((item) => (
                      <div
                        key={item.id}
                        className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
                          editingCertificationId === item.id ? "border-cyan-500" : ""
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          {item.title}
                          <span className="ml-2 font-mono text-xs text-muted-foreground">
                            {item.issuer} · {item.issueDate}
                          </span>
                        </span>
                        <span className="flex shrink-0 gap-3">
                          <button
                            onClick={() => startEditCertification(item)}
                            className="font-mono text-xs text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteCertification(item.id)}
                            className="font-mono text-xs text-red-500 transition hover:text-red-400"
                          >
                            Delete
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* Experience Tab */}
                <TabsContent value="experience" className="mt-0 flex min-w-0 flex-col gap-4">
                  <p className={labelClass}>{editingExpId ? "Edit experience" : "Add experience"}</p>

                  <input
                    className={field}
                    placeholder="Type (e.g. Project, Work, Internship)"
                    aria-label="Experience type"
                    value={expForm.type}
                    onChange={(e) => setExpForm((f) => ({ ...f, type: e.target.value }))}
                  />

                  <input
                    className={field}
                    placeholder="Title (e.g. Thesis Management System)"
                    aria-label="Experience title"
                    value={expForm.title}
                    onChange={(e) => setExpForm((f) => ({ ...f, title: e.target.value }))}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={field}
                      placeholder="Organization"
                      aria-label="Organization"
                      value={expForm.org}
                      onChange={(e) => setExpForm((f) => ({ ...f, org: e.target.value }))}
                    />
                    <input
                      className={field}
                      placeholder="Years (e.g. 2024 — Present)"
                      aria-label="Years"
                      value={expForm.years}
                      onChange={(e) => setExpForm((f) => ({ ...f, years: e.target.value }))}
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={expForm.current}
                      onChange={(e) => setExpForm((f) => ({ ...f, current: e.target.checked }))}
                    />
                    Ongoing
                  </label>

                  <textarea
                    className={`${field} h-20 resize-none`}
                    placeholder="Short summary"
                    aria-label="Summary"
                    value={expForm.summary}
                    onChange={(e) => setExpForm((f) => ({ ...f, summary: e.target.value }))}
                  />
                  <textarea
                    className={`${field} h-28 resize-none`}
                    placeholder={"What I did (one per line)"}
                    aria-label="Highlights, one per line"
                    value={expForm.highlightsText}
                    onChange={(e) => setExpForm((f) => ({ ...f, highlightsText: e.target.value }))}
                  />
                  <input
                    className={field}
                    placeholder="Tech used, comma separated (e.g. Next.js, Prisma)"
                    aria-label="Tech used"
                    value={expForm.stackText}
                    onChange={(e) => setExpForm((f) => ({ ...f, stackText: e.target.value }))}
                  />

                  <div className="flex gap-2">
                    <Button onClick={saveExperience} disabled={savingExp} className="flex-1">
                      {savingExp ? "Saving..." : editingExpId ? "Save changes" : "Add experience"}
                    </Button>
                    {editingExpId && (
                      <Button variant="outline" onClick={resetExpForm}>
                        Cancel
                      </Button>
                    )}
                  </div>

                  <hr />
                  <p className={labelClass}>Existing experience</p>
                  <div className="flex flex-col gap-2">
                    {experiences.length === 0 && (
                      <p className="text-sm text-muted-foreground">Nothing added yet.</p>
                    )}
                    {experiences.map((x) => (
                      <div
                        key={x.id}
                        className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
                          editingExpId === x.id ? "border-cyan-500" : ""
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          {x.title}
                          <span className="ml-2 font-mono text-xs text-muted-foreground">{x.years}</span>
                        </span>
                        <span className="flex shrink-0 gap-3">
                          <button
                            onClick={() => startEditExperience(x)}
                            className="font-mono text-xs text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteExperience(x.id)}
                            className="font-mono text-xs text-red-500 transition hover:text-red-400"
                          >
                            Delete
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}