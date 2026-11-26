import type { Metadata, Viewport } from "next";
import { FitplanProvider } from "@/components/providers/FitplanProvider";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "FITPLAN · Personal Fitness & Nutrition",
  description:
    "Mobile-first personal fitness, Ethiopian nutrition, training analytics, and habit tracking PWA.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FITPLAN",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#28763e",
};

const themeInitScript = `
try {
  var t = localStorage.getItem('fitplan-theme');
  var resolved = (t === 'dark' || t === 'light')
    ? t
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = resolved;
} catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <FitplanProvider>
          <AppShell>{children}</AppShell>
        </FitplanProvider>
      </body>
    </html>
  );
}
