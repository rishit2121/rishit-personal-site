import type { Metadata, Viewport } from "next"
import { Inter_Tight } from "next/font/google"

import { Providers } from "@/components/providers"
import { site } from "@/lib/site"
import "./globals.css"

const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: software engineer`, template: `%s · ${site.name}` },
  description: site.summary,
  authors: [{ name: site.name }],
  openGraph: { title: site.name, description: site.summary, url: site.url, siteName: site.name, type: "website" },
  twitter: { card: "summary", title: site.name, description: site.summary },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1b1e" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${interTight.variable} antialiased`}>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
