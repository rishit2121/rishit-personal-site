import { existsSync } from "node:fs"
import path from "node:path"

import { Hero } from "@/components/hero"
import { Awards, Contact, Experience, Projects, Research } from "@/components/sections"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Cursor } from "@/components/cursor"

// Runs at build time: the resume link only renders once public/resume.pdf exists.
const hasResume = existsSync(path.join(process.cwd(), "public", "resume.pdf"))

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-6">
        <Hero hasResume={hasResume} />
        <Experience />
        <Projects />
        <Research />
        <Awards />
        <Contact />
      </main>
      <SiteFooter />
      <Cursor />
    </>
  )
}
