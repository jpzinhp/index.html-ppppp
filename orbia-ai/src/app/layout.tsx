import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "ORBIA AI — Seu mundo. Uma inteligência.", template: "%s · ORBIA AI" },
  description:
    "Crie, planeje, aprenda e desenvolva suas ideias em um único lugar com a ORBIA AI: chat, ORBIA ONE, Studio, Builder, Study, Business e Media.",
  applicationName: "ORBIA AI",
  appleWebApp: { capable: true, title: "ORBIA AI", statusBarStyle: "black-translucent" },
  openGraph: {
    title: "ORBIA AI — Seu mundo. Uma inteligência.",
    description: "Uma inteligência. Infinitas possibilidades.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#05060d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-violet focus:px-4 focus:py-2 focus:text-white">
          Pular para o conteúdo
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
