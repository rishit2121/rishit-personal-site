import { site } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-5xl px-6 py-10 text-sm text-muted-foreground">
      © {new Date().getFullYear()} {site.name}
    </footer>
  )
}
