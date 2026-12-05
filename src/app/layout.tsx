import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "MetroFlow — Every Route. Better Choices. | Delhi Metro Multi-Route Planner",
  description:
    "Find least-station metro routes and all meaningful alternative interchange options across Delhi-NCR with official DMRC fare slabs, first & last train timings, and an interactive zoomable map.",
  keywords: [
    "Delhi Metro",
    "DMRC",
    "Metro Route Planner",
    "Delhi Metro Multi Route",
    "DMRC Fares",
    "MetroFlow",
  ],
  authors: [{ name: "MetroFlow" }],
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('metroflow_theme') || 'system';
    var d = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (d) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="h-full bg-[#F5F6F7] dark:bg-[#09090B] text-neutral-900 dark:text-zinc-50 transition-colors duration-200">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
