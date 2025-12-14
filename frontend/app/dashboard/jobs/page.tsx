"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Briefcase, Calendar, Check, Filter, Search, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

// --- Types ---
interface Job {
  id: number
  companyName: string
  title: string
  salary: string
  location: string
  deadline: string
  description: string
  eligibilityCriteria: {
    minCgpa: number
    branches: string[]
    maxBacklogs: number
  }
}

interface Application {
  jobId: number
  status: string
}

interface UserProfile {
  profileCompletionPercentage: number
  department: string
  cgpa: number
}

export default function JobsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<Job[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<Set<number>>(new Set())
  const [profile, setProfile] = useState<UserProfile | null>(null)
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("")
  const [filterOpen, setFilterOpen] = useState(false)

  // 1. Fetch Data on Load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const headers = { "Authorization": `Bearer ${token}` }

        // Parallel Fetch: Jobs, My Applications, Profile
        const [jobsRes, appsRes, profileRes] = await Promise.all([
          fetch("http://localhost:8080/api/jobs", { headers }),
          fetch("http://localhost:8080/api/applications/my-applications", { headers }),
          fetch("http://localhost:8080/api/student/profile", { headers })
        ])

        if (jobsRes.ok) {
          setJobs(await jobsRes.json())
        }

        if (appsRes.ok) {
          const apps: Application[] = await appsRes.json()
          // Store applied Job IDs in a Set for O(1) lookup
          setAppliedJobIds(new Set(apps.map(app => app.jobId)))
        }

        if (profileRes.ok) {
          setProfile(await profileRes.json())
        }

      } catch (error) {
        console.error("Failed to load data", error)
        toast({ variant: "destructive", title: "Error", description: "Failed to load jobs." })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  // 2. Handle Application
  const handleApply = async (jobId: number) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/applications/${jobId}/apply`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      })

      if (res.ok) {
        toast({ title: "Success!", description: "Application submitted successfully." })
        // Update local state to reflect change immediately
        setAppliedJobIds(prev => new Set(prev).add(jobId))
      } else {
        const errorData = await res.text() // Backend sends simple string error often
        toast({ 
          variant: "destructive", 
          title: "Application Failed", 
          description: errorData || "You might not meet the eligibility criteria." 
        })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." })
    }
  }

  // Helper: Filter Logic
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const isProfileComplete = (profile?.profileCompletionPercentage || 0) >= 50 // Threshold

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
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
            <p className="text-muted-foreground">Browse and apply for job opportunities</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search jobs..."
                className="w-full pl-8 sm:w-[200px] lg:w-[300px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" onClick={() => setFilterOpen(!filterOpen)}>
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Filter Panel (Visual Only for now) */}
        {filterOpen && (
          <Card className="border border-muted shadow-sm">
            <CardContent className="pt-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input placeholder="e.g. Software Engineer" />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input placeholder="e.g. Bangalore" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t bg-muted/20 px-6 py-4">
              <Button variant="outline">Reset</Button>
              <Button>Apply Filters</Button>
            </CardFooter>
          </Card>
        )}

        {/* Jobs Tabs */}
        <Tabs defaultValue="all">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="all">All Jobs</TabsTrigger>
            <TabsTrigger value="applied">Applied</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4 pt-4">
            {filteredJobs.length === 0 ? (
              <div className="flex h-[400px] items-center justify-center rounded-md border border-dashed">
                <p className="text-muted-foreground">No jobs found</p>
              </div>
            ) : (
              filteredJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  isApplied={appliedJobIds.has(job.id)} 
                  canApply={isProfileComplete}
                  onApply={() => handleApply(job.id)}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="applied" className="space-y-4 pt-4">
            {filteredJobs.filter(j => appliedJobIds.has(j.id)).length === 0 ? (
               <div className="flex h-[400px] items-center justify-center rounded-md border border-dashed">
               <p className="text-muted-foreground">You haven&apos;t applied to any jobs yet</p>
             </div>
            ) : (
              filteredJobs
                .filter(j => appliedJobIds.has(j.id))
                .map(job => (
                  <JobCard 
                    key={job.id} 
                    job={job} 
                    isApplied={true} 
                    canApply={isProfileComplete}
                    onApply={() => {}} 
                  />
                ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

// --- Sub-Component: Job Card ---
interface JobCardProps {
  job: Job
  isApplied: boolean
  canApply: boolean
  onApply: () => void
}

function JobCard({ job, isApplied, canApply, onApply }: JobCardProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [isApplying, setIsApplying] = useState(false)

  const handleApplyClick = async () => {
    setIsApplying(true)
    await onApply()
    setIsApplying(false)
    setShowDetails(false)
  }

  // Format date safely
  const formattedDate = new Date(job.deadline).toLocaleDateString()

  return (
    <Card className="overflow-hidden transition-all duration-200 hover:shadow-md">
      <CardHeader className="bg-card/50 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div>
            <CardTitle className="text-xl font-bold">{job.title}</CardTitle>
            <CardDescription className="text-base mt-1">
              {job.companyName} • {job.location}
            </CardDescription>
          </div>
          <Badge className="bg-primary/90 hover:bg-primary text-primary-foreground self-start">{job.salary}</Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-3">
          <div className="flex items-center text-sm">
            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Deadline: <span className="font-medium">{formattedDate}</span></span>
          </div>
          <div className="flex items-center text-sm">
            <Briefcase className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>
              Eligibility: <span className="font-medium">
                {job.eligibilityCriteria?.minCgpa ? `CGPA > ${job.eligibilityCriteria.minCgpa}` : "Open"}
              </span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description || "No description provided."}</p>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-4 sm:justify-between border-t bg-muted/10 px-6 py-4">
        <Dialog open={showDetails} onOpenChange={setShowDetails}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto">View Details</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="text-xl">{job.title} at {job.companyName}</DialogTitle>
              <DialogDescription className="text-base">{job.location} • {job.salary}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <h4 className="font-medium text-lg">Job Description</h4>
                <p className="text-sm text-muted-foreground">{job.description || "No detailed description available."}</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-lg">Requirements</h4>
                <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                  <li>Minimum CGPA: {job.eligibilityCriteria?.minCgpa || "N/A"}</li>
                  <li>Allowed Branches: {job.eligibilityCriteria?.branches?.join(", ") || "All"}</li>
                  <li>Max Backlogs: {job.eligibilityCriteria?.maxBacklogs ?? "N/A"}</li>
                </ul>
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={handleApplyClick} 
                disabled={isApplied || isApplying} // <--- Removed !canApply
                className="w-full sm:w-auto"
                >
                {isApplying ? "Applying..." : isApplied ? "Applied" : "Apply Now"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="w-full sm:w-auto">
                <Button 
                  onClick={handleApplyClick} 
                  disabled={isApplied || isApplying} // <--- Removed !canApply
                  className="w-full transition-all duration-200"
                >
                  {isApplying ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : isApplied ? <Check className="mr-2 h-4 w-4" /> : null}
                  {isApplied ? "Applied" : "Apply Now"}
                </Button>
              </div>
            </TooltipTrigger>
            {!canApply && !isApplied && (
              <TooltipContent className="max-w-xs">
                <p>Complete your profile (at least 50%) to apply.</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      </CardFooter>
    </Card>
  )
}