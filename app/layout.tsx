import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "./components/navbar";
import { PortfolioStyleToggle, ThemeToggle } from "@/components/ui/theme-provider";
import ThemeProviderWrapper from "@/components/ui/ThemeProviderWrapper";
import { Toaster } from "@/components/ui/sonner";
import ViewTracker from "./components/ViewTracker";
import prisma from "@/lib/db";

// Re-fetch the bio metadata at most once an hour so SEO edits go live without a redeploy.
export const revalidate = 3600;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-pixelify",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  let profile = null;
  try {
    profile = await prisma.bio.findFirst();
  } catch (error) {
    console.error("Failed to load metadata:", error);
  }

  const title = profile?.seoTitle || "Kit Francis Besa | Full-Stack Developer";
  const description =
    profile?.seoDescription ||
    "Kit Francis Besa is a student at the University of Antique. See his projects, tech stack and contact details.";
  const ogTitle = profile?.ogTitle || title;
  const ogDescription =
    profile?.ogDescription || "Portfolio of Kit Francis Besa, University of Antique.";

  return {
    metadataBase: new URL("https://www.kitfrancisbesa.me"),
    title: { default: title, template: "%s" },
    description,
    alternates: { canonical: "./" },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      siteName: "Kit Francis Besa",
      type: "profile",
      locale: "en_PH",
    },
    twitter: {
      card: "summary",
      title: ogTitle,
      description: ogDescription,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} ${pixelify.variable}`}
      data-portfolio-style="bryl-minimal"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";document.documentElement.dataset.portfolioStyle=localStorage.getItem("portfolio-style")==="retro-mono"?"retro-mono":"bryl-minimal"}catch{}`,
          }}
        />
        <ThemeProviderWrapper>
          {/* Desktop only. On mobile the toggle lives in the navbar's top bar. */}
          <div className="fixed top-4 right-4 z-50 hidden items-center gap-2 lg:flex">
            <PortfolioStyleToggle />
            <ThemeToggle />
          </div>
          <Navbar />
          <div>{children}</div>
          <Toaster />
          <ViewTracker />
        </ThemeProviderWrapper>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "@id": "https://www.kitfrancisbesa.me/#person",
              name: "Kit Francis Besa",
              alternateName: ["stoick"],
              url: "https://www.kitfrancisbesa.me",
              description:
                "Kit Francis Besa is a full-stack developer and student at the University of Antique in Sibalom, Antique, Philippines.",
              jobTitle: "Full-Stack Developer",
              alumniOf: { "@type": "CollegeOrUniversity", name: "University of Antique" },
              sameAs: [
                "https://facebook.com/kitbesa",
                "https://github.com/kitfrancis",
                "https://www.instagram.com/kititeee/",
                "https://www.linkedin.com/in/kitfrancis-besa-263a963b8/",
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}