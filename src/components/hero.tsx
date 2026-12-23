"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { AnimatePresence, motion } from "motion/react"

import { site, upNext } from "@/lib/site"

// three.js only loads in the browser, after the text is on screen.
const ObjectRing = dynamic(() => import("@/components/object-ring"), { ssr: false })

const linkClass =
  "underline decoration-foreground/20 underline-offset-4 transition-colors hover:decoration-foreground"

export function Hero({ hasResume }: { hasResume: boolean }) {
  const [focus, setFocus] = React.useState<string | null>(null)
  return (
    <section id="top" className="grid min-h-[78svh] content-center items-center gap-6 py-12 md:grid-cols-[1.1fr_1fr] md:gap-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="text-4xl font-medium tracking-[-0.035em] text-balance sm:text-5xl">
          {site.name}
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          {site.degree} at {site.school}, class of {site.gradYear}. Incoming {upNext.role} at{" "}
          <a href={upNext.url} target="_blank" rel="noopener" className={`text-foreground ${linkClass}`}>
            {upNext.company}
          </a>
          , {upNext.term}.
        </p>
        <p className="mt-4 max-w-md leading-relaxed text-pretty text-muted-foreground">{site.summary}</p>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href={`mailto:${site.email}`} className={linkClass}>Email</a>
          <a href={site.github} target="_blank" rel="noopener" className={linkClass}>GitHub</a>
          <a href={site.linkedin} target="_blank" rel="noopener" className={linkClass}>LinkedIn</a>
          {hasResume && (
            <a href={site.resume} target="_blank" rel="noopener" className={linkClass}>Resume</a>
          )}
        </p>
      </motion.div>

      <motion.div
        aria-hidden
        data-cursor="sphere"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative order-first aspect-square w-full max-w-72 md:order-none md:max-w-none"
      >
        <ObjectRing onFocus={setFocus} />
        {/* tells visitors what the ring is */}
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          About me
        </p>
        {/* names the object at the front of the ring */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[8%] flex justify-center">
          <AnimatePresence mode="wait">
            {focus && (
              <motion.span
                key={focus}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="text-xs tracking-wide text-muted-foreground"
              >
                {focus}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  )
}
