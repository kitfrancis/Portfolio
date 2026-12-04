// app/certificate/page.tsx
// Server component: metadata, SEO data, heading and the (sample) certifications.
// The interactive accordion lives in ./certification-list.tsx

import type { Metadata } from "next";
import CertificationList, { type Certification } from "./certification-list";

export const metadata: Metadata = {
  title: "Certifications | Kit Francis Besa",
  description: "Certifications and courses completed by Kit Francis Besa, student developer at the University of Antique.",
  alternates: { canonical: "/certificate" },
};

// TODO: replace this sample data with your database call, for example:
// const certifications = await prisma.certification.findMany({ orderBy: { issueDate: "desc" } });
const certifications: Certification[] = [
  {
    id: "1",
    title: "Responsive Web Design",
    issuer: "freeCodeCamp",
    issueDate: "2026-10",
    credentialId: "kitbesa-rwd-2026",
    credentialUrl: "https://www.freecodecamp.org/certification",
    description: "Built five responsive projects, from a tribute page to a product landing page.",
    skills: ["HTML", "CSS", "Accessibility"],
    imageUrl: null,
    featured: true,
  },
  {
    id: "2",
    title: "JavaScript Algorithms and Data Structures",
    issuer: "freeCodeCamp",
    issueDate: "2026-08",
    credentialId: null,
    credentialUrl: null,
    description: "Practiced core JavaScript, problem solving and data structures.",
    skills: ["JavaScript", "Algorithms"],
    imageUrl: null,
    featured: false,
  },
  {
    id: "3",
    title: "Introduction to Cloud Computing",
    issuer: "Coursera",
    issueDate: "2026-05",
    expiryDate: "2029-05",
    credentialId: null,
    credentialUrl: null,
    description: "Covered the basics of cloud services, storage and networking.",
    skills: ["Cloud", "Networking"],
    imageUrl: null,
    featured: false,
  },
];

export default function CertificatePage() {
  // Helps Google connect these credentials to you. Remove if you don't want it.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: certifications.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "EducationalOccupationalCredential",
        name: c.title,
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: c.issuer },
        ...(c.credentialUrl ? { url: c.credentialUrl } : {}),
      },
    })),
  };

  const count = certifications.length;

  return (
    // lg:pl-78 reserves room for the 312px sidebar, so the content centers in the space beside it.
    <main className="w-full lg:pl-78">
      <div className="mx-auto w-full max-w-230 px-4 py-16 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Certificates</p>
        <h1 className="text-4xl font-bold tracking-tighter lg:text-5xl">Learning, on the record</h1>
        <p className="mt-5 text-sm text-muted-foreground sm:text-base">
          {count} {count === 1 ? "certification" : "certifications"}. Open one to see the details.
        </p>

        <div className="mt-12">
          <CertificationList certifications={certifications} />
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </div>
    </main>
  );
}