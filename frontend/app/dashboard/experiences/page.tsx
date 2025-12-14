"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Calendar, MessageSquare, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface Experience {
  id: number
  studentName: string
  companyName: string
  role: string
  createdAt: string
  content: string
  rounds: string[]
  tips: string
}

export default function ExperiencesPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  // Form State
  const [formData, setFormData] = useState({
    companyName: "",
    role: "",
    rounds: "", // comma separated string for input
    content: "",
    tips: ""
  })

  // 1. Fetch Experiences
  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        const token = localStorage.getItem("token")
        if(!token) return 

        const res = await fetch("http://localhost:8080/api/experiences", {
          headers: { "Authorization": `Bearer ${token}` }
        })
        if (res.ok) {
          setExperiences(await res.json())
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchExperiences()
  }, [])

  // 2. Handle Submit
  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token")
      
      // Convert comma-separated rounds to array
      const payload = {
        ...formData,
        rounds: formData.rounds.split(",").map(r => r.trim()).filter(r => r !== "")
      }

      const res = await fetch("http://localhost:8080/api/experiences", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const newExp = await res.json()
        setExperiences([newExp, ...experiences]) // Prepend to list
        setIsDialogOpen(false)
        setFormData({ companyName: "", role: "", rounds: "", content: "", tips: "" }) // Reset
        toast({ title: "Success", description: "Experience shared successfully!" })
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to submit." })
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." })
    }
  }

  // Handle Form Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value })
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Experiences</h1>
            <p className="text-muted-foreground">Share and learn from interview experiences</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <MessageSquare className="mr-2 h-4 w-4" />
                Share Experience
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Share Your Interview Experience</DialogTitle>
                <DialogDescription>Help others by sharing your interview journey</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company</Label>
                    <Input id="companyName" value={formData.companyName} onChange={handleChange} placeholder="e.g., Google" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input id="role" value={formData.role} onChange={handleChange} placeholder="e.g., SDE-1" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rounds">Interview Rounds (comma separated)</Label>
                  <Input id="rounds" value={formData.rounds} onChange={handleChange} placeholder="e.g., Aptitude, Technical, HR" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Your Experience</Label>
                  <Textarea id="content" value={formData.content} onChange={handleChange} placeholder="Describe the process..." className="min-h-[150px]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tips">Tips for Others</Label>
                  <Textarea id="tips" value={formData.tips} onChange={handleChange} placeholder="Any advice?" className="min-h-[80px]" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSubmit}>Share Experience</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-6">
          {experiences.length === 0 ? (
             <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed">
               <p className="text-muted-foreground">No experiences shared yet. Be the first!</p>
             </div>
          ) : (
            experiences.map((experience) => (
              <ExperienceCard key={experience.id} experience={experience} />
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

function ExperienceCard({ experience }: { experience: Experience }) {
  // Safe date formatting
  const formattedDate = experience.createdAt ? new Date(experience.createdAt).toLocaleDateString() : 'Just now'

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar>
            <AvatarImage src={`/placeholder-user.jpg`} />
            <AvatarFallback>{experience.studentName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <CardTitle className="text-xl">
              {experience.companyName} - {experience.role}
            </CardTitle>
            <CardDescription className="flex items-center">
              <span>Shared by {experience.studentName}</span>
              <span className="mx-2">•</span>
              <Calendar className="mr-1 h-3 w-3" />
              <span>{formattedDate}</span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground whitespace-pre-line">{experience.content}</p>

        {experience.rounds && experience.rounds.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Interview Rounds</h4>
            <div className="flex flex-wrap gap-2">
              {experience.rounds.map((round, index) => (
                <Badge key={index} variant="secondary">
                  {round}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {experience.tips && (
          <div className="space-y-2">
            <h4 className="font-medium">Tips for Candidates</h4>
            <p className="text-sm text-muted-foreground">{experience.tips}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}