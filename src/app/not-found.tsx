import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export const metadata = { title: "404" }

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl place-content-center gap-4 px-6">
      <p className="text-sm text-muted-foreground">
        Page not found
      </p>
      
      <h1 className="font-sans text-5xl font-semibold tracking-tight">404</h1>
      <Link href="/" className={buttonVariants({ variant: "outline", className: "w-fit" })}>
        Back home
      </Link>
    </main>
  )
}
