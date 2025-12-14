import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      <div className="container flex max-w-md flex-col items-center justify-center gap-6 text-center">
        <div className="space-y-2">
          <h1 className="text-8xl font-bold tracking-tighter text-primary">404</h1>
          <h2 className="text-3xl font-bold tracking-tighter">Page not found</h2>
          <p className="text-muted-foreground">Oops! The page you were looking for doesn't exist or has been moved.</p>
        </div>
        <div className="animate-bounce rounded-full bg-primary/10 p-4">
          <svg
            className="h-10 w-10 text-primary"
            fill="none"
            height="24"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="24"
          >
            <path d="M12 2v8" />
            <path d="m4.93 10.93 1.41 1.41" />
            <path d="M2 18h2" />
            <path d="M20 18h2" />
            <path d="m19.07 10.93-1.41 1.41" />
            <path d="M22 22H2" />
            <path d="m16 6-4 4-4-4" />
            <path d="M16 18a4 4 0 0 0-8 0" />
          </svg>
        </div>
        <Link href="/">
          <Button size="lg" className="group relative overflow-hidden rounded-full px-6">
            <span className="ease absolute inset-0 flex h-full w-full translate-y-full items-center justify-center bg-foreground text-background duration-300 group-hover:translate-y-0">
              Take me home
            </span>
            <span className="ease flex h-full items-center justify-center duration-300 group-hover:-translate-y-full">
              Go Back Home
            </span>
          </Button>
        </Link>
      </div>
    </div>
  )
}

