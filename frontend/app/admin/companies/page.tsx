"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Building, Plus, Loader2, Pencil, Trash2, Check, X, FileText } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"

interface Company { id: number; name: string; location: string; website: string; description: string }
interface Job { id: number; title: string; salary: string; deadline: string; location: string }
interface Applicant { id: number; studentName: string; studentEmail: string; studentCgpa: number; studentResumeUrl: string; status: string }

export default function CompaniesPage() {
  const { toast } = useToast()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Modal States
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [currentCompanyId, setCurrentCompanyId] = useState<number | null>(null)
  
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [companyJobs, setCompanyJobs] = useState<Job[]>([])
  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null)
  
  const [submitting, setSubmitting] = useState(false)
  const [loadingApplicants, setLoadingApplicants] = useState(false)

  // Forms
  const [companyForm, setCompanyForm] = useState({ name: "", location: "", website: "", description: "" })
  const [jobForm, setJobForm] = useState({ title: "", salary: "", location: "", deadline: "", minCgpa: "", branches: "", maxBacklogs: "" })

  // 1. Fetch Companies
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return
        const res = await fetch("http://localhost:8080/api/companies", { headers: { "Authorization": `Bearer ${token}` } })
        if (res.ok) setCompanies(await res.json())
      } catch (error) { console.error(error) } finally { setLoading(false) }
    }
    fetchCompanies()
  }, [])

  // 2. Fetch Jobs when Company Selected
  useEffect(() => {
    if (!selectedCompany) return
    const fetchJobs = async () => {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/jobs/company/${selectedCompany.id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) setCompanyJobs(await res.json())
    }
    fetchJobs()
  }, [selectedCompany])

  // --- CRUD Functions ---

  const handleCompanySubmit = async () => {
    setSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const url = isEditMode 
        ? `http://localhost:8080/api/admin/companies/${currentCompanyId}`
        : "http://localhost:8080/api/admin/companies"
      const method = isEditMode ? "PUT" : "POST"

      const res = await fetch(url, {
        method: method,
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(companyForm)
      })

      if (res.ok) {
        const saved = await res.json()
        if (isEditMode) {
          setCompanies(companies.map(c => c.id === currentCompanyId ? saved : c))
          toast({ title: "Success", description: "Company updated!" })
        } else {
          setCompanies([...companies, saved])
          toast({ title: "Success", description: "Company added!" })
        }
        closeCompanyModal()
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Operation failed" }) }
    finally { setSubmitting(false) }
  }

  const handleDeleteCompany = async (id: number) => {
    if (!confirm("Delete this company? This will also remove it from lists.")) return
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/admin/companies/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) {
        setCompanies(companies.filter(c => c.id !== id))
        toast({ title: "Deleted", description: "Company removed." })
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Failed to delete" }) }
  }

  const handlePostJob = async () => {
    if (!selectedCompany) return
    setSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const payload = {
        companyId: selectedCompany.id,
        title: jobForm.title,
        salary: jobForm.salary,
        location: jobForm.location || selectedCompany.location,
        deadline: jobForm.deadline ? new Date(jobForm.deadline).toISOString().replace("Z", "") : null,
        isActive: true,
        eligibilityCriteria: {
          minCgpa: parseFloat(jobForm.minCgpa) || 0,
          maxBacklogs: parseInt(jobForm.maxBacklogs) || 0,
          branches: jobForm.branches.split(",").map(b => b.trim()).filter(b => b !== "")
        }
      }
      const res = await fetch("http://localhost:8080/api/admin/jobs", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        const newJob = await res.json()
        setCompanyJobs([...companyJobs, newJob])
        toast({ title: "Success", description: "Job posted!" })
        setJobForm({ title: "", salary: "", location: "", deadline: "", minCgpa: "", branches: "", maxBacklogs: "" })
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Failed to post job" }) }
    finally { setSubmitting(false) }
  }

  const handleDeleteJob = async (jobId: number) => {
    if (!confirm("Delete this job?")) return
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/admin/jobs/${jobId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) {
        setCompanyJobs(companyJobs.filter(j => j.id !== jobId))
        toast({ title: "Deleted", description: "Job removed." })
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Failed to delete" }) }
  }

  // --- Applicant Logic ---
  const handleViewApplicants = async (jobId: number) => {
    setSelectedJobId(jobId)
    setLoadingApplicants(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/applications/job/${jobId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) setApplicants(await res.json())
    } catch (error) { toast({ variant: "destructive", title: "Error", description: "Failed to load applicants" }) }
    finally { setLoadingApplicants(false) }
  }

  const handleStatusUpdate = async (appId: number, status: string) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/applications/${appId}/status?status=${status}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) {
        toast({ title: "Updated", description: `Applicant ${status.toLowerCase()}` })
        setApplicants(prev => prev.map(app => app.id === appId ? { ...app, status } : app))
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Update failed" }) }
  }

  const handleViewResume = async (url: string) => {
    try {
        const token = localStorage.getItem("token")
        const res = await fetch(url, { headers: { "Authorization": `Bearer ${token}` } })
        if (res.ok) {
          const blob = await res.blob()
          window.open(window.URL.createObjectURL(blob), '_blank')
        }
      } catch (e) { console.error(e) }
  }

  // --- Helpers ---
  const openEditModal = (c: Company) => {
    setCompanyForm({ name: c.name, location: c.location, website: c.website, description: c.description })
    setCurrentCompanyId(c.id)
    setIsEditMode(true)
    setIsCompanyModalOpen(true)
  }

  const closeCompanyModal = () => {
    setIsCompanyModalOpen(false)
    setIsEditMode(false)
    setCurrentCompanyId(null)
    setCompanyForm({ name: "", location: "", website: "", description: "" })
  }

  const filteredCompanies = companies.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight">Manage Companies</h1>
          <div className="flex gap-2">
            <Input placeholder="Search..." className="w-[300px]" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            <Dialog open={isCompanyModalOpen} onOpenChange={(open) => { if (!open) closeCompanyModal(); else setIsCompanyModalOpen(true); }}>
              <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4"/> Add Company</Button></DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader><DialogTitle>{isEditMode ? "Edit Company" : "Add New Company"}</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <Input placeholder="Name" value={companyForm.name} onChange={e => setCompanyForm({...companyForm, name: e.target.value})} />
                  <Input placeholder="Location" value={companyForm.location} onChange={e => setCompanyForm({...companyForm, location: e.target.value})} />
                  <Input placeholder="Website" value={companyForm.website} onChange={e => setCompanyForm({...companyForm, website: e.target.value})} />
                  <Textarea placeholder="Description" value={companyForm.description} onChange={e => setCompanyForm({...companyForm, description: e.target.value})} />
                </div>
                <DialogFooter><Button onClick={handleCompanySubmit} disabled={submitting}>Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card><CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 uppercase"><tr className="border-b"><th className="px-6 py-3">Company</th><th className="px-6 py-3">Actions</th></tr></thead>
            <tbody>
              {filteredCompanies.map(company => (
                <tr key={company.id} className="border-b hover:bg-muted/50">
                  <td className="px-6 py-4">
                    <p className="font-medium">{company.name}</p>
                    <p className="text-xs text-muted-foreground">{company.location}</p>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelectedCompany(company)}>Details</Button>
                    <Button variant="ghost" size="icon" onClick={() => openEditModal(company)}><Pencil className="h-4 w-4 text-blue-500"/></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteCompany(company.id)}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>

        {/* Details & Job Modal */}
        <Dialog open={!!selectedCompany} onOpenChange={(open) => !open && setSelectedCompany(null)}>
          <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{selectedCompany?.name}</DialogTitle></DialogHeader>
            <Tabs defaultValue="jobs">
              <TabsList><TabsTrigger value="jobs">Jobs & Applicants</TabsTrigger><TabsTrigger value="post">Post Job</TabsTrigger></TabsList>
              
              <TabsContent value="jobs" className="space-y-4 pt-4">
                {companyJobs.length === 0 ? <p className="text-muted-foreground">No jobs posted.</p> : (
                  companyJobs.map(job => (
                    <Card key={job.id} className="border p-4">
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <h4 className="font-bold">{job.title}</h4>
                          <p className="text-xs text-muted-foreground">{job.salary} • {new Date(job.deadline).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" variant="secondary" onClick={() => handleViewApplicants(job.id)}>View Applicants</Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteJob(job.id)}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                        </div>
                      </div>

                      {/* Applicants List */}
                      {selectedJobId === job.id && (
                        <div className="bg-muted/30 p-3 rounded-md">
                          {loadingApplicants ? <Loader2 className="animate-spin h-4 w-4"/> : 
                           applicants.length === 0 ? <p className="text-xs">No applicants yet.</p> : (
                             <div className="space-y-2">
                               {applicants.map(app => (
                                 <div key={app.id} className="flex items-center justify-between bg-background p-2 rounded border">
                                   <div className="flex items-center gap-2">
                                     <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">{app.studentName.charAt(0)}</div>
                                     <div>
                                       <p className="text-sm font-medium">{app.studentName}</p>
                                       <p className="text-xs text-muted-foreground">CGPA: {app.studentCgpa}</p>
                                     </div>
                                   </div>
                                   <div className="flex items-center gap-2">
                                     {app.studentResumeUrl && (
                                       <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleViewResume(app.studentResumeUrl)}><FileText className="h-3 w-3"/></Button>
                                     )}
                                     {app.status === 'APPLIED' && (
                                       <>
                                         <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600" onClick={() => handleStatusUpdate(app.id, 'SHORTLISTED')}><Check className="h-3 w-3"/></Button>
                                         <Button size="icon" variant="ghost" className="h-6 w-6 text-red-600" onClick={() => handleStatusUpdate(app.id, 'REJECTED')}><X className="h-3 w-3"/></Button>
                                       </>
                                     )}
                                     <Badge variant="outline">{app.status}</Badge>
                                   </div>
                                 </div>
                               ))}
                             </div>
                           )}
                        </div>
                      )}
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="post" className="pt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Title" value={jobForm.title} onChange={e => setJobForm({...jobForm, title: e.target.value})} />
                  <Input placeholder="Salary" value={jobForm.salary} onChange={e => setJobForm({...jobForm, salary: e.target.value})} />
                  <Input type="datetime-local" value={jobForm.deadline} onChange={e => setJobForm({...jobForm, deadline: e.target.value})} />
                  <Input placeholder="Branches" value={jobForm.branches} onChange={e => setJobForm({...jobForm, branches: e.target.value})} />
                </div>
                <Button className="w-full" onClick={handlePostJob} disabled={submitting}>Post Job</Button>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}