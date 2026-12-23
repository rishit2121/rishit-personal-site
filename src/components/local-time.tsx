"use client"

import * as React from "react"

import { site } from "@/lib/site"

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: site.timezone,
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
  timeZoneName: "short",
})

function read(d: Date) {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]))
  const h = Number(p.hour) % 12
  const m = Number(p.minute)
  const s = Number(p.second)
  return {
    text: `${p.hour}:${p.minute} ${p.dayPeriod}`,
    tz: p.timeZoneName,
    // hand angles in degrees
    hour: (h + m / 60) * 30,
    minute: (m + s / 60) * 6,
    second: s * 6,
  }
}

/** A tiny analog face plus the time in Berkeley. PST/PDT switches automatically. */
export function LocalTime() {
  const [now, setNow] = React.useState<Date | null>(null)

  React.useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const t = now && read(now)
  return (
    <p
      className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums"
    >
      <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1" />
        {t && (
          <g strokeLinecap="round">
            <line x1="8" y1="8" x2="8" y2="4.6" stroke="currentColor" strokeWidth="1.4" transform={`rotate(${t.hour} 8 8)`} />
            <line x1="8" y1="8" x2="8" y2="2.8" stroke="currentColor" strokeWidth="1" transform={`rotate(${t.minute} 8 8)`} />
            <line
              x1="8" y1="9.2" x2="8" y2="2.4"
              stroke="var(--brand)" strokeWidth=".6"
              transform={`rotate(${t.second} 8 8)`}
              className="motion-reduce:hidden"
            />
          </g>
        )}
        <circle cx="8" cy="8" r=".9" fill="currentColor" />
      </svg>
      {t ? (
        <span>
          <span className="text-foreground">{t.text}</span> {t.tz}
        </span>
      ) : (
        <span className="invisible">0:00 PM PST</span>
      )}
    </p>
  )
}
