"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Edit, Filter, MoreHorizontal, Search, Eye, Check, Ban, Loader2, Mail, Phone, MapPin, Github, Linkedin, FileText } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

// --- Interface matching Backend DTO ---
interface Student {
  id: number
  fullName: string
  enrollmentNo: string
  email: string
  contact: string
  department: string
  batch: string
  cgpa: number
  backlogs: number
  profileCompletionPercentage: number
  isPlaced: boolean
  githubLink?: string
  linkedinLink?: string
  resumeUrl?: string
}

export default function StudentsPage() {
  const { toast } = useToast()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Modal State
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

  // 1. Fetch Students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const res = await fetch("http://localhost:8080/api/admin/students", {
          headers: { "Authorization": `Bearer ${token}` }
        })

        if (res.ok) {
          setStudents(await res.json())
        } else {
          console.error("Failed to fetch students")
        }
      } catch (error) {
        console.error(error)
        toast({ variant: "destructive", title: "Error", description: "Could not load students." })
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [toast])

  // Filter Logic
  const filteredStudents = students.filter(
    (student) =>
      student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.enrollmentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.department?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleViewResume = async (url: string) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(url, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) {
        const blob = await res.blob()
        const objectUrl = window.URL.createObjectURL(blob)
        window.open(objectUrl, '_blank')
      } else {
        toast({ variant: "destructive", title: "Error", description: "Could not load resume" })
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Students</h1>
            <p className="text-muted-foreground">View and manage registered students</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search students..."
                className="w-full rounded-md pl-8 md:w-[300px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className="border-b transition-colors hover:bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium">Student</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Department</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">CGPA</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Backlogs</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Profile</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Placement</th>
                    <th className="h-12 px-4 text-left align-middle font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-4 text-center text-muted-foreground">
                        No students found matching your search.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, index) => (
                      <tr key={index} className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src="/placeholder-user.jpg" />
                              <AvatarFallback>{student.fullName?.charAt(0) || "S"}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{student.fullName}</p>
                              <p className="text-xs text-muted-foreground">{student.enrollmentNo}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 align-middle">{student.department || "-"}</td>
                        <td className="p-4 align-middle">{student.cgpa || "0.0"}</td>
                        <td className="p-4 align-middle">{student.backlogs || "0"}</td>
                        <td className="p-4 align-middle">
                          {/* FIX: Added '|| 0' to handle nulls */}
                          <Badge variant={(student.profileCompletionPercentage || 0) >= 80 ? "default" : "secondary"}>
                            {student.profileCompletionPercentage || 0}%
                          </Badge>
                        </td>
                        <td className="p-4 align-middle">
                          <Badge variant={student.isPlaced ? "default" : "outline"} className={student.isPlaced ? "bg-green-600" : ""}>
                            {student.isPlaced ? "Placed" : "Not Placed"}
                          </Badge>
                        </td>
                        <td className="p-4 align-middle">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {/* FIX: Added onClick handler */}
                              <DropdownMenuItem onClick={() => setSelectedStudent(student)}>
                                <Eye className="mr-2 h-4 w-4" /> View Profile
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* VIEW PROFILE DIALOG */}
        <Dialog open={!!selectedStudent} onOpenChange={(open) => !open && setSelectedStudent(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Student Profile</DialogTitle>
              <DialogDescription>Detailed view of {selectedStudent?.fullName}</DialogDescription>
            </DialogHeader>
            
            {selectedStudent && (
              <div className="grid gap-6 py-4">
                {/* Header Info */}
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="text-lg bg-primary/10">{selectedStudent.fullName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold">{selectedStudent.fullName}</h3>
                    <p className="text-muted-foreground">{selectedStudent.enrollmentNo}</p>
                    <div className="flex gap-2 mt-2">
                        <Badge variant="outline">{selectedStudent.department}</Badge>
                        <Badge variant="outline">{selectedStudent.batch}</Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t pt-4">
                    <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Email</p>
                        <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3 text-muted-foreground"/>
                            <span className="text-sm font-medium">{selectedStudent.email}</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Contact</p>
                        <div className="flex items-center gap-2">
                            <Phone className="h-3 w-3 text-muted-foreground"/>
                            <span className="text-sm font-medium">{selectedStudent.contact || "N/A"}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t pt-4">
                    <div>
                        <p className="text-xs text-muted-foreground">CGPA</p>
                        <p className="text-lg font-bold">{selectedStudent.cgpa || 0}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Backlogs</p>
                        <p className="text-lg font-bold text-red-500">{selectedStudent.backlogs || 0}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Status</p>
                        <Badge className="mt-1">{selectedStudent.isPlaced ? "Placed" : "Open"}</Badge>
                    </div>
                </div>

                <div className="flex flex-col gap-2 border-t pt-4">
                    <p className="text-xs text-muted-foreground mb-2">Links & Resume</p>
                    <div className="flex gap-2">
                        {selectedStudent.githubLink && (
                            <Button variant="outline" size="sm" asChild>
                                <a href={selectedStudent.githubLink} target="_blank" rel="noreferrer"><Github className="mr-2 h-4 w-4"/> GitHub</a>
                            </Button>
                        )}
                        {selectedStudent.linkedinLink && (
                            <Button variant="outline" size="sm" asChild>
                                <a href={selectedStudent.linkedinLink} target="_blank" rel="noreferrer"><Linkedin className="mr-2 h-4 w-4"/> LinkedIn</a>
                            </Button>
                        )}
                        {selectedStudent.resumeUrl && (
                            <Button size="sm" onClick={() => handleViewResume(selectedStudent.resumeUrl!)}>
                                <FileText className="mr-2 h-4 w-4"/> View Resume
                            </Button>
                        )}
                    </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedStudent(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </DashboardLayout>
  )
}