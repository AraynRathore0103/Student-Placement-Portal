"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Briefcase, Building, Calendar, FileText, GraduationCap, Users, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

// --- Interfaces ---
interface AdminStats {
  totalStudents: number
  placedStudents: number
  registeredCompanies: number
  activeJobs: number
  placementRate: number
}

interface Job {
  id: number
  companyName: string
  title: string
  location: string
  salary: string
  deadline: string
  isActive: boolean
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AdminStats>({
    totalStudents: 0,
    placedStudents: 0,
    registeredCompanies: 0,
    activeJobs: 0,
    placementRate: 0
  })
  const [recentJobs, setRecentJobs] = useState<Job[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token")
        const role = localStorage.getItem("role")

        if (!token || role !== "ADMIN") {
          router.push("/auth/login")
          return
        }

        const headers = { "Authorization": `Bearer ${token}` }

        const [statsRes, jobsRes] = await Promise.all([
          fetch("http://localhost:8080/api/dashboard/admin/stats", { headers }),
          fetch("http://localhost:8080/api/jobs", { headers }) // Reusing public jobs endpoint for now
        ])

        if (statsRes.ok) setStats(await statsRes.json())
        if (jobsRes.ok) setRecentJobs(await jobsRes.json())

      } catch (error) {
        console.error("Failed to load admin dashboard", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>
  }

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, Admin! Here&apos;s an overview of the placement activities.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">Registered candidates</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Registered Companies</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.registeredCompanies}</div>
              <p className="text-xs text-muted-foreground">Partner companies</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeJobs}</div>
              <p className="text-xs text-muted-foreground">Currently open positions</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Placement Rate</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.placementRate}%</div>
              <p className="text-xs text-muted-foreground">Students placed so far</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          
          {/* Recent Jobs Table */}
          <Card className="md:col-span-2 lg:col-span-4">
            <CardHeader>
              <CardTitle>Active Job Openings</CardTitle>
              <CardDescription>Latest roles posted for students</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentJobs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active jobs found.</p>
                ) : (
                  recentJobs.slice(0, 5).map((job, index) => (
                    <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div className="space-y-1">
                        <p className="font-medium">{job.companyName}</p>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Briefcase className="mr-1 h-4 w-4" />
                          <span>{job.title}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="mr-1 h-4 w-4" />
                          <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Active
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{job.salary}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-4 text-right">
                <Link href="/admin/companies">
                  <Button variant="outline" size="sm">Manage Companies</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions & Static Stats (Placeholders for now) */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Link href="/admin/notices">
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="mr-2 h-4 w-4" />
                  Post New Notice
                </Button>
              </Link>
              <Link href="/admin/companies">
                <Button className="w-full justify-start" variant="outline">
                  <Building className="mr-2 h-4 w-4" />
                  Add New Company
                </Button>
              </Link>
              <Link href="/admin/calendar">
              <Button className="w-full justify-start" variant="outline">
                <Calendar className="mr-2 h-4 w-4" />
                Update Company Calendar
              </Button>
            </Link>
              <Link href="/admin/students">
                <Button className="w-full justify-start" variant="outline">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Students
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}