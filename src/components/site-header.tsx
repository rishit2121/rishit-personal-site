import { LocalTime } from "@/components/local-time"
import { ThemeToggle } from "@/components/theme-toggle"

const links = [
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#research", label: "Research" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-6">
        <a href="#top" className="font-medium tracking-tight">
          Rishit Agrawal
        </a>
        <nav className="ml-auto hidden items-center gap-6 text-sm text-muted-foreground sm:flex" aria-label="Sections">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:ml-0">
          <span aria-hidden className="hidden h-4 w-px bg-border sm:block" />
          <LocalTime />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
