import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/navbar";
import { ThemeToggle } from "@/components/ui/theme-provider";
import ThemeProviderWrapper from "@/components/ui/ThemeProviderWrapper";
import { Toaster } from "@/components/ui/sonner";
import ViewTracker from "./components/ViewTracker";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kitfrancisbesa.me"),
  title: {
    default: "Kit Francis Besa | Full-Stack Developer",
    template: "%s | Kit Francis Besa",
  },
  description:
    "Kit Francis Besa is a student at the University of Antique. See his projects, tech stack and contact details.",
    alternates: { canonical: "https://www.kitfrancisbesa.me" },
  openGraph: {
    title: "Kit Francis Besa | Full-Stack Developer",
    description: "Portfolio of Kit Francis Besa, University of Antique.",
    siteName: "Kit Francis Besa",
    type: "profile",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans antialiased">
        <ThemeProviderWrapper>
          {/* Desktop only. On mobile the toggle lives in the navbar's top bar. */}
          <div className="fixed top-4 right-4 z-50 hidden lg:block">
            <ThemeToggle />
          </div>
          <Navbar />
          <div>{children}</div>
          <Toaster />
          <ViewTracker />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Person",
                name: "Kit Francis Besa",
                url: "https://www.kitfrancisbesa.me",
                jobTitle: "Software Engineer",
                alumniOf: { "@type": "CollegeOrUniversity", name: "University of Antique" },
                sameAs: [
                  "https://facebook.com/kitbesa",
                  "https://github.com/kitfrancis",
                  "https://www.instagram.com/kititeee/",
                ],
              }).replace(/</g, "\\u003c"),
            }}
          />
        </ThemeProviderWrapper>
      </body>
    </html>
  );
}