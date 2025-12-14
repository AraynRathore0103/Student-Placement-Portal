"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Loader2, Award, Download } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

// --- Interfaces ---
interface PlacementRecord {
  id: number
  studentName: string
  studentEmail: string
  companyName: string
  jobTitle: string
  packageLpa: number
  placedDate: string
}

// Helper interfaces for dropdowns
interface StudentOption { id: number; fullName: string; email: string }
interface CompanyOption { id: number; name: string }
interface JobOption { id: number; title: string; companyId: number }

export default function PlacementRecordsPage() {
  const { toast } = useToast()
  const [records, setRecords] = useState<PlacementRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Modal & Form States
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Dropdown Data
  const [students, setStudents] = useState<StudentOption[]>([])
  const [companies, setCompanies] = useState<CompanyOption[]>([])
  const [jobs, setJobs] = useState<JobOption[]>([])
  
  // Form Data
  const [formData, setFormData] = useState({
    studentId: "",
    companyId: "",
    jobId: "",
    packageLpa: ""
  })

  // 1. Fetch Records (and dropdown data)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const headers = { "Authorization": `Bearer ${token}` }

        // Fetch All Necessary Data in Parallel
        const [recordsRes, studentsRes, companiesRes, jobsRes] = await Promise.all([
          fetch("http://localhost:8080/api/placements", { headers }),
          fetch("http://localhost:8080/api/admin/students", { headers }),
          fetch("http://localhost:8080/api/companies", { headers }),
          fetch("http://localhost:8080/api/jobs", { headers }) // Note: Ideally fetch ALL jobs, not just active ones
        ])

        if (recordsRes.ok) setRecords(await recordsRes.json())
        
        // Populate dropdown options
        if (studentsRes.ok) {
            const allStudents: any[] = await studentsRes.json()
            // Only show students who are NOT placed yet? Or allow multiples? Let's show all.
            setStudents(allStudents.map(s => ({ id: s.id || 0, fullName: s.fullName, email: s.email }))) 
            // Note: Backend DTO for /admin/students didn't have 'id' initially. 
            // **Important:** Ensure StudentDto in backend has 'id'. 
            // If not, we might need to rely on email or add ID to DTO. 
            // Let's assume we added 'id' to StudentDto in previous steps (if not, add it now).
        }
        if (companiesRes.ok) setCompanies(await companiesRes.json())
        if (jobsRes.ok) setJobs(await jobsRes.json())

      } catch (error) {
        console.error(error)
        toast({ variant: "destructive", title: "Error", description: "Failed to load data" })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  // 2. Handle Submit
  const handleSubmit = async () => {
    if (!formData.studentId || !formData.companyId || !formData.jobId || !formData.packageLpa) {
      toast({ variant: "destructive", title: "Error", description: "All fields are required" })
      return
    }

    setSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const payload = {
        studentId: parseInt(formData.studentId),
        companyId: parseInt(formData.companyId),
        jobId: parseInt(formData.jobId),
        packageLpa: parseFloat(formData.packageLpa)
      }

      const res = await fetch("http://localhost:8080/api/placements/admin", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const newRecord = await res.json()
        setRecords([...records, newRecord])
        setIsDialogOpen(false)
        setFormData({ studentId: "", companyId: "", jobId: "", packageLpa: "" })
        toast({ title: "Success", description: "Placement record added!" })
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to add record." })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong" })
    } finally {
      setSubmitting(false)
    }
  }

  // Filter Logic
  const filteredRecords = records.filter(r => 
    r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Filter Jobs based on selected Company
  const availableJobs = jobs.filter(j => j.companyId.toString() === formData.companyId)

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Placement Records</h1>
            <p className="text-muted-foreground">Track and manage student placements</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search records..."
                className="w-full rounded-md pl-8 md:w-[300px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Add Record
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Add Placement Record</DialogTitle>
                  <DialogDescription>Mark a student as placed.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  
                  {/* Select Student */}
                  <div className="space-y-2">
                    <Label>Student</Label>
                    <Select onValueChange={(val) => setFormData({...formData, studentId: val})}>
                      <SelectTrigger><SelectValue placeholder="Select Student" /></SelectTrigger>
                      <SelectContent>
                        {students.map(s => (
                          <SelectItem key={s.id} value={s.id.toString()}>
                            {s.fullName} ({s.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Select Company */}
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Select onValueChange={(val) => setFormData({...formData, companyId: val, jobId: ""})}>
                      <SelectTrigger><SelectValue placeholder="Select Company" /></SelectTrigger>
                      <SelectContent>
                        {companies.map(c => (
                          <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Select Job (Filtered by Company) */}
                  <div className="space-y-2">
                    <Label>Job Role</Label>
                    <Select 
                      disabled={!formData.companyId} 
                      onValueChange={(val) => setFormData({...formData, jobId: val})}
                    >
                      <SelectTrigger><SelectValue placeholder="Select Job Role" /></SelectTrigger>
                      <SelectContent>
                        {availableJobs.map(j => (
                          <SelectItem key={j.id} value={j.id.toString()}>{j.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Package */}
                  <div className="space-y-2">
                    <Label>Package (LPA)</Label>
                    <Input 
                      type="number" 
                      step="0.1" 
                      placeholder="e.g. 12.5" 
                      value={formData.packageLpa}
                      onChange={(e) => setFormData({...formData, packageLpa: e.target.value})}
                    />
                  </div>

                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleSubmit} disabled={submitting}>
                    {submitting ? <Loader2 className="animate-spin" /> : "Save Record"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Records Table */}
        <Card>
          <CardContent className="p-0">
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className="border-b transition-colors hover:bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium">Student</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Company</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Role</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Package</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">No placement records found.</td></tr>
                  ) : (
                    filteredRecords.map((record) => (
                      <tr key={record.id} className="border-b hover:bg-muted/50">
                        <td className="p-4 align-middle font-medium">
                            {record.studentName}<br/>
                            <span className="text-xs text-muted-foreground">{record.studentEmail}</span>
                        </td>
                        <td className="p-4 align-middle">{record.companyName}</td>
                        <td className="p-4 align-middle">{record.jobTitle}</td>
                        <td className="p-4 align-middle">
                            <Badge className="bg-green-600">{record.packageLpa} LPA</Badge>
                        </td>
                        <td className="p-4 align-middle text-muted-foreground">
                            {new Date(record.placedDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}