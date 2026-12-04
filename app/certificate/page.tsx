// app/certificate/page.tsx
// Server component: metadata, SEO data, heading and saved certifications.
// The interactive accordion lives in ./certification-list.tsx

import type { Metadata } from "next";
import prisma from "@/lib/db";
import CertificationList from "./certification-list";

export const metadata: Metadata = {
  title: "Certifications | Kit Francis Besa",
  description: "Certifications and courses completed by Kit Francis Besa, student developer at the University of Antique.",
  alternates: { canonical: "/certificate" },
};

export default async function CertificatePage() {
  const certifications = await prisma.certification.findMany({
    orderBy: { issueDate: "desc" },
  });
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
          {count === 0
            ? "No certifications added yet."
            : `${count} ${count === 1 ? "certification" : "certifications"}. Open one to see the details.`}
        </p>

        <div className="mt-12">
          <CertificationList certifications={certifications} />
        </div>

        {count > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
          />
        )}
      </div>
    </main>
  );
}