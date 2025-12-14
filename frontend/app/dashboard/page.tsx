"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Briefcase, Calendar, Clock, FileText, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

// --- Interface Definitions ---
interface DashboardStats {
  appliedJobs: number
  upcomingInterviews: number
  resourcesAccessed: number
  profileCompletion: number
}

interface Job {
  id: number
  companyName: string
  title: string
  salary: string
  location: string
  deadline: string
  eligibilityCriteria: {
    minCgpa: number
    branches: string[]
  }
}

interface Notice {
  id: number
  title: string
  description: string
  type: string
  publishDate: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  
  // State for all data
  const [stats, setStats] = useState<DashboardStats>({
    appliedJobs: 0,
    upcomingInterviews: 0,
    resourcesAccessed: 0,
    profileCompletion: 0
  })
  const [jobs, setJobs] = useState<Job[]>([])
  const [notices, setNotices] = useState<Notice[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) {
          router.push("/auth/login")
          return
        }

        const headers = {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }

        // Fetch Stats, Jobs, and Notices in parallel
        const [statsRes, jobsRes, noticesRes] = await Promise.all([
          fetch("http://localhost:8080/api/dashboard/student/stats", { headers }),
          fetch("http://localhost:8080/api/jobs", { headers }),
          fetch("http://localhost:8080/api/notices", { headers })
        ])

        if (statsRes.ok) setStats(await statsRes.json())
        if (jobsRes.ok) setJobs(await jobsRes.json())
        if (noticesRes.ok) setNotices(await noticesRes.json())

      } catch (error) {
        console.error("Error fetching dashboard data", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  // --- Helper to format dates ---
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    })
  }

  // Cards Configuration
  const statCards = [
    {
      title: "Applied Jobs",
      value: stats.appliedJobs.toString(),
      change: "Updated just now",
      icon: Briefcase,
    },
    {
      title: "Upcoming Interviews",
      value: stats.upcomingInterviews.toString(),
      change: "Check calendar for details",
      icon: Calendar,
    },
    {
      title: "Resources Available",
      value: stats.resourcesAccessed.toString(),
      change: "Total learning materials",
      icon: BookOpen,
    },
    {
      title: "Profile Completion",
      value: `${stats.profileCompletion}%`,
      change: stats.profileCompletion < 100 ? "Complete your profile now" : "Profile looks great!",
      icon: FileText,
    },
  ]

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here&apos;s what&apos;s happening with your placement journey.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card, index) => (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <card.icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          
          {/* Upcoming Companies List */}
          <Card className="md:col-span-2 lg:col-span-4">
            <CardHeader>
              <CardTitle>Upcoming Companies</CardTitle>
              <CardDescription>Active job openings visiting campus</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {jobs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active jobs at the moment.</p>
                ) : (
                  jobs.slice(0, 3).map((job) => ( // Show only top 3
                    <div key={job.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div className="space-y-1">
                        <p className="font-medium">{job.companyName}</p>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Briefcase className="mr-1 h-4 w-4" />
                          <span>{job.title}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="mr-1 h-4 w-4" />
                          {/* Format Deadline Date */}
                          <span>Deadline: {formatDate(job.deadline)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className="mb-1">{job.salary}</Badge>
                        <p className="text-xs text-muted-foreground">
                          {job.eligibilityCriteria?.minCgpa ? `CGPA > ${job.eligibilityCriteria.minCgpa}` : 'Open to all'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-4 text-right">
                <Link href="/dashboard/jobs">
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Latest Notices List */}
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Latest Notices</CardTitle>
              <CardDescription>Important announcements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notices.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No notices yet.</p>
                ) : (
                  notices.slice(0, 3).map((notice) => ( // Show only top 3
                    <div key={notice.id} className="border-b pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">{notice.title}</h3>
                        <Badge variant="outline">{formatDate(notice.publishDate)}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {notice.description}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}