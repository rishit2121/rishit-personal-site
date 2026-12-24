import { ArrowUpRightIcon } from "lucide-react"

import { awards, experience, projects, research, researchBook, site } from "@/lib/site"

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid gap-6 py-16 md:grid-cols-[11rem_1fr] md:gap-10 md:py-20">
      <h2 className="text-sm text-muted-foreground">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

const underline =
  "underline decoration-foreground/20 underline-offset-4 transition-colors hover:decoration-foreground"

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={`group inline-flex items-center gap-0.5 ${underline}`}>
      {children}
      <ArrowUpRightIcon className="size-3.5 opacity-50 transition-transform group-hover:translate-x-px group-hover:-translate-y-px" />
    </a>
  )
}

function Row({ title, meta, sub }: { title: React.ReactNode; meta: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-medium">{title}</h3>
        <span className="text-sm text-muted-foreground tabular-nums">{meta}</span>
      </div>
      {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
    </>
  )
}

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ul className="space-y-10">
        {experience.map((job) => (
          <li key={job.company}>
            <Row
              title={
                <>
                  {job.company}
                  {job.upcoming && <span className="ml-2 text-sm font-normal text-brand">Incoming</span>}
                </>
              }
              meta={job.period}
              sub={job.role}
            />
            {job.points.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-foreground/85">
                {job.points.map((p) => (
                  <li key={p} className="text-pretty">{p}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="space-y-10">
        {projects.map((p) => (
          <li key={p.name}>
            <Row title={<Ext href={p.href}>{p.name}</Ext>} meta={p.period ?? ""} sub={p.tagline} />
            <p className="mt-3 text-[15px] leading-relaxed text-pretty text-foreground/85">{p.description}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {p.stack.join(" · ")}
              {p.award && <span className="text-foreground/85"> · {p.award}</span>}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Research() {
  return (
    <Section id="research" title="Research">
      <ul className="space-y-6">
        {research.map((r) => (
          <li key={r.title}>
            <Row title={<Ext href={r.href}>{r.title}</Ext>} meta={r.venue} />
            <p className="mt-1 text-[15px] text-foreground/85">{r.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">
        Springer papers appear in <i>{researchBook}</i>. ICISSP and Springer work done at San Jose State University.
      </p>
    </Section>
  )
}

export function Awards() {
  return (
    <Section id="awards" title="Awards">
      <ul className="grid gap-x-8 gap-y-2 text-[15px] text-foreground/85 sm:grid-cols-2">
        {awards.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </Section>
  )
}

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="max-w-lg text-[15px] leading-relaxed text-foreground/85">
        The best way to reach me is email:{" "}
        <a href={`mailto:${site.email}`} className={underline}>
          {site.email}
        </a>
        .
      </p>
      <p className="mt-4 flex gap-5 text-sm">
        <Ext href={site.github}>GitHub</Ext>
        <Ext href={site.linkedin}>LinkedIn</Ext>
        <Ext href={site.resume}>Resume</Ext>
      </p>
    </Section>
  )
}
