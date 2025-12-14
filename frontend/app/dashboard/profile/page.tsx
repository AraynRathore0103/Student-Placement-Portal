"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { PlusCircle, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface StudentProfile {
  fullName: string
  email: string
  enrollmentNo: string
  contact: string
  department: string
  batch: string
  cgpa: number
  backlogs: number
  githubLink: string
  linkedinLink: string
  profileCompletionPercentage: number
  resumeUrl?: string;
}

export default function ProfilePage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // State for profile data
  const [profile, setProfile] = useState<StudentProfile>({
    fullName: "",
    email: "",
    enrollmentNo: "",
    contact: "",
    department: "",
    batch: "",
    cgpa: 0,
    backlogs: 0,
    githubLink: "",
    linkedinLink: "",
    profileCompletionPercentage: 0
  })

  // Skills state (Frontend only for now, until backend is updated)
  const [skills, setSkills] = useState<string[]>(["Java", "Spring Boot"])
  const [newSkill, setNewSkill] = useState("")

  // 1. Fetch Profile Data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const res = await fetch("http://localhost:8080/api/student/profile", {
          headers: { "Authorization": `Bearer ${token}` }
        })

        if (res.ok) {
          const data = await res.json()
          setProfile(data)
        } else {
          toast({ variant: "destructive", title: "Error", description: "Failed to load profile" })
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [toast])

  // 2. Handle Input Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setProfile(prev => ({
      ...prev,
      [id]: id === 'cgpa' || id === 'backlogs' ? Number(value) : value
    }))
  }

  // 3. Save Profile
  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:8080/api/student/profile", {
        method: "PUT",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(profile)
      })

      if (res.ok) {
        const updatedProfile = await res.json()
        setProfile(updatedProfile)
        toast({ title: "Success", description: "Profile updated successfully!" })
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to update profile." })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." })
    } finally {
      setSaving(false)
    }
  }

  // --- Skills Logic (UI only) ---
  const addSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill])
      setNewSkill("")
    }
  }
  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((skill) => skill !== skillToRemove))
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>
  }
  
  // 4. Handle Resume Upload
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    const formData = new FormData()
    formData.append("file", file)

    toast({ title: "Uploading...", description: "Please wait while we upload your resume." })

    try {
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:8080/api/student/resume", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}` 
          // Note: Do NOT set Content-Type header manually for FormData, fetch does it automatically with boundary
        },
        body: formData
      })

      if (res.ok) {
        const updatedProfile = await res.json()
        setProfile(updatedProfile)
        toast({ title: "Success", description: "Resume uploaded successfully!" })
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to upload resume." })
      }
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error", description: "Upload error." })
    }
  }
  // 5. Handle View Resume (Fetch with Token)
  const handleViewResume = async () => {
    if (!profile.resumeUrl) return

    try {
      const token = localStorage.getItem("token")
      const res = await fetch(profile.resumeUrl, {
        headers: { "Authorization": `Bearer ${token}` }
      })

      if (res.ok) {
        // Create a local URL for the file
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        
        // Open in new tab
        window.open(url, '_blank')
      } else {
        toast({ variant: "destructive", title: "Error", description: "Could not load resume." })
      }
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." })
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal information and academic details</p>
        </div>

        <div className="grid gap-6 md:grid-cols-6">
          {/* Sidebar Summary Card */}
          <Card className="md:col-span-2 overflow-hidden border border-muted h-fit">
            <CardHeader className="bg-muted/20 pb-4">
              <CardTitle className="text-center">Profile Summary</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center text-center pt-6">
              <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                <AvatarImage src="/placeholder-user.jpg" alt="Profile" />
                <AvatarFallback className="bg-primary/10 text-xl font-bold">
                  {profile.fullName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <h3 className="mt-4 text-xl font-bold">{profile.fullName}</h3>
              <p className="text-sm text-muted-foreground">{profile.department || "Department N/A"}</p>
              <div className="mt-2 flex items-center">
                <Badge className="bg-primary/90 hover:bg-primary text-primary-foreground">
                  CGPA: {profile.cgpa || "N/A"}
                </Badge>
              </div>

              <div className="w-full mt-6 mb-2">
                <div className="flex justify-between mb-1 text-sm">
                  <span>Profile Completion</span>
                  <span className="font-medium">{profile.profileCompletionPercentage}%</span>
                </div>
                <Progress value={profile.profileCompletionPercentage} className="h-2" />
              </div>

              <Separator className="my-4" />
              
              <div className="w-full space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Enrollment:</span>
                  <span className="text-sm text-muted-foreground">{profile.enrollmentNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Email:</span>
                  <span className="text-sm text-muted-foreground text-xs truncate max-w-[150px]" title={profile.email}>
                    {profile.email}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Forms Section */}
          <div className="md:col-span-4 space-y-6">
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 bg-muted/50 p-1">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="academic">Academic</TabsTrigger>
                <TabsTrigger value="links">Links</TabsTrigger>
              </TabsList>

              {/* Personal Tab */}
              <TabsContent value="personal" className="space-y-4 pt-4">
                <Card className="border border-muted shadow-sm">
                  <CardHeader className="bg-muted/20 pb-4">
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input id="fullName" value={profile.fullName} disabled className="bg-muted/50" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" value={profile.email} disabled className="bg-muted/50" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact">Contact Number</Label>
                        <Input id="contact" value={profile.contact} onChange={handleChange} placeholder="+91 9999999999" />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/10 px-6 py-4">
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              {/* Academic Tab */}
              <TabsContent value="academic" className="space-y-4 pt-4">
                <Card className="border border-muted shadow-sm">
                  <CardHeader className="bg-muted/20 pb-4">
                    <CardTitle>Academic Details</CardTitle>
                    <CardDescription>This information is used for job eligibility</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="department">Department (e.g. CSE)</Label>
                        <Input id="department" value={profile.department || ""} onChange={handleChange} placeholder="CSE" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="batch">Batch (e.g. 2025)</Label>
                        <Input id="batch" value={profile.batch || ""} onChange={handleChange} placeholder="2025" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="cgpa">CGPA</Label>
                        <Input id="cgpa" type="number" step="0.01" value={profile.cgpa || 0} onChange={handleChange} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="backlogs">Active Backlogs</Label>
                        <Input id="backlogs" type="number" value={profile.backlogs || 0} onChange={handleChange} />
                      </div>
                    </div>
                    
                    {/* Resume Upload Section */}
                    <div className="space-y-2">
                      <Label htmlFor="resume">Resume (PDF)</Label>
                      <div className="flex items-center gap-4">
                        <Input 
                          id="resume" 
                          type="file" 
                          accept="application/pdf"
                          className="border-input/60 focus-visible:ring-primary/30" 
                          onChange={handleResumeUpload} // We need to add this function
                        />
                        {profile.resumeUrl && (
                          <Button 
                            variant="outline" 
                            type="button" // Important: Prevent form submission
                            onClick={handleViewResume}
                          >
                            View Current
                          </Button>
                        )}
                      </div>
                      {profile.resumeUrl ? (
                        <p className="text-xs text-green-600 flex items-center mt-1">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Resume uploaded
                        </p>
                      ) : (
                        <p className="text-xs text-amber-600 flex items-center mt-1">
                          <AlertCircle className="h-3 w-3 mr-1" /> No resume uploaded yet
                        </p>
                      )}
                    </div>

                  </CardContent>
                  <CardFooter className="border-t bg-muted/10 px-6 py-4">
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              {/* Links Tab */}
              <TabsContent value="links" className="space-y-4 pt-4">
                <Card className="border border-muted shadow-sm">
                  <CardHeader className="bg-muted/20 pb-4">
                    <CardTitle>Professional Links</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div className="space-y-2">
                      <Label htmlFor="githubLink">GitHub Profile</Label>
                      <Input id="githubLink" value={profile.githubLink || ""} onChange={handleChange} placeholder="https://github.com/..." />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="linkedinLink">LinkedIn Profile</Label>
                      <Input id="linkedinLink" value={profile.linkedinLink || ""} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/10 px-6 py-4">
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

            </Tabs>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}