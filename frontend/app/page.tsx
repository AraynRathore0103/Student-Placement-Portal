import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, CheckCircle2, Globe, Users, Briefcase, GraduationCap } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0A0F1C] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-800 bg-[#0A0F1C]/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-blue-500" />
            <span className="text-lg font-bold tracking-tight">College Placement Portal</span>
          </div>
          <nav className="hidden gap-6 md:flex">
            <Link className="text-sm font-medium hover:text-blue-400 transition-colors" href="/about">
              About
            </Link>
            <Link className="text-sm font-medium hover:text-blue-400 transition-colors" href="/contact">
              Contact
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-white hover:text-blue-400 hover:bg-transparent">
                Login
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-blue-600 hover:bg-blue-700">Register</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container px-4 md:px-6 py-12 md:py-24 lg:py-32 flex flex-col items-center text-center">
          <div className="mx-auto max-w-3xl space-y-4">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
              Your Gateway to Career Success
            </h1>
            <p className="mx-auto max-w-[700px] text-gray-400 md:text-xl">
              Connect with top companies, manage your resume, and kickstart your career journey through our comprehensive placement ecosystem.
            </p>
          </div>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link href="/auth/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 h-12 px-8 text-lg">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" size="lg" className="h-12 px-8 text-lg border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white bg-transparent">
                Learn More
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="container px-4 md:px-6 py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-gray-800 bg-[#111827] p-6 shadow-sm">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Briefcase className="h-6 w-6 text-blue-500" />
              </div>
              <h3 className="text-lg font-bold">Dream Companies</h3>
              <p className="mt-2 text-sm text-gray-400">
                Apply to top-tier tech giants and startups directly through our streamlined application process.
              </p>
            </div>
            <div className="rounded-xl border border-gray-800 bg-[#111827] p-6 shadow-sm">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Users className="h-6 w-6 text-emerald-500" />
              </div>
              <h3 className="text-lg font-bold">Placement Records</h3>
              <p className="mt-2 text-sm text-gray-400">
                Transparent placement statistics and success stories to inspire and guide your preparation.
              </p>
            </div>
            <div className="rounded-xl border border-gray-800 bg-[#111827] p-6 shadow-sm">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                <Globe className="h-6 w-6 text-purple-500" />
              </div>
              <h3 className="text-lg font-bold">Resources</h3>
              <p className="mt-2 text-sm text-gray-400">
                Access curated study materials, interview experiences, and resume building workshops.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4 md:px-6">
          <p className="text-center text-sm text-gray-400 md:text-left">
            © 2025 College Placement Cell. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link href="/about" className="text-sm text-gray-400 hover:underline">
              About
            </Link>
            <Link href="/contact" className="text-sm text-gray-400 hover:underline">
              Contact
            </Link>
            <Link href="/privacy" className="text-sm text-gray-400 hover:underline">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}