"use client"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  FileText,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  User,
  Users,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { AnimatePresence, motion } from "framer-motion"

interface DashboardLayoutProps {
  children: React.ReactNode
  userType?: "student" | "admin"
}

export function DashboardLayout({ children, userType = "student" }: DashboardLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    // Clear credentials
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    router.push("/auth/login")
  }

  const studentNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/dashboard/profile", label: "My Profile", icon: User },
    { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
    { href: "/dashboard/companies", label: "Companies", icon: Briefcase },
    { href: "/dashboard/resources", label: "Resources", icon: BookOpen },
    { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
    { href: "/dashboard/experiences", label: "Experiences", icon: MessageSquare },
  ]

  const adminNavItems = [
    { href: "/admin", label: "Dashboard", icon: Home },
    { href: "/admin/companies", label: "Manage Companies", icon: Briefcase },
    { href: "/admin/students", label: "Manage Students", icon: Users },
    { href: "/admin/notices", label: "Notice Board", icon: Bell },
    { href: "/admin/records", label: "Placement Records", icon: FileText },
    { href: "/admin/calendar", label: "Calendar", icon: Calendar },
  ]

  const navItems = userType === "student" ? studentNavItems : adminNavItems

  const NavLink = ({ item, onClick }: { item: (typeof navItems)[0]; onClick?: () => void }) => {
    const isActive = pathname === item.href
    const Icon = item.icon

    return (
      <Link
        href={item.href}
        className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${
          isActive
            ? "bg-primary text-primary-foreground font-medium"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
        onClick={onClick}
      >
        <Icon
          className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${isActive ? "text-primary-foreground" : ""}`}
        />
        <span>{item.label}</span>
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-lg bg-primary z-[-1]"
            layoutId="sidebar-highlight"
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
          />
        )}
      </Link>
    )
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 md:gap-4">
            <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 sm:max-w-xs">
                <div className="flex items-center justify-between">
                  <Link href="/" className="flex items-center gap-2 font-bold text-xl">
                    College Portal
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <nav className="mt-8 flex flex-col gap-1.5">
                  {navItems.map((item, index) => (
                    <NavLink key={index} item={item} onClick={() => setIsSidebarOpen(false)} />
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
              <span className="hidden md:inline-block">College Placement Portal</span>
              <span className="md:hidden">CPP</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            
            {/* Removed Notification Bell here */}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src="/placeholder-user.jpg" alt="User" />
                    <AvatarFallback className="bg-primary/10">{userType === "student" ? "ST" : "AD"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* Only show Profile link if user is a STUDENT */}
                {userType === "student" && (
                  <DropdownMenuItem asChild>
                    <Link
                      href="/dashboard/profile"
                      className="flex w-full cursor-pointer items-center"
                    >
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                )}

                {/* Removed Settings Link */}

                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-64 border-r bg-card md:block">
          <div className="flex h-full flex-col gap-2 p-4">
            <nav className="grid gap-1.5 px-2 py-4">
              {navItems.map((item, index) => (
                <NavLink key={item.href} item={item} />
              ))}
            </nav>
          </div>
        </aside>
        <main className="flex-1 overflow-auto p-4 md:p-6 transition-all">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}