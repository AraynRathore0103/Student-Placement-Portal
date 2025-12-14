"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Bell, Calendar, Plus, Search, Trash2, Loader2, Pencil } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface Notice {
  id: number
  title: string
  description: string
  type: string
  publishDate: string
}

export default function NoticesPage() {
  const { toast } = useToast()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Modal & Edit States
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [currentNoticeId, setCurrentNoticeId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "GENERAL",
    publishDate: new Date().toISOString().split('T')[0]
  })

  // 1. Fetch Notices
  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return
        const res = await fetch("http://localhost:8080/api/notices", {
          headers: { "Authorization": `Bearer ${token}` }
        })
        if (res.ok) setNotices(await res.json())
      } catch (error) { console.error(error) } finally { setLoading(false) }
    }
    fetchNotices()
  }, [])

  // 2. Handle Delete
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this notice?")) return
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8080/api/admin/notices/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) {
        setNotices(notices.filter(n => n.id !== id))
        toast({ title: "Deleted", description: "Notice removed." })
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Failed to delete" }) }
  }

  // 3. Open Edit Modal
  const openEditModal = (notice: Notice) => {
    setFormData({
      title: notice.title,
      description: notice.description,
      type: notice.type,
      publishDate: notice.publishDate
    })
    setCurrentNoticeId(notice.id)
    setIsEditMode(true)
    setIsDialogOpen(true)
  }

  // 4. Handle Create / Update
  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const url = isEditMode 
        ? `http://localhost:8080/api/admin/notices/${currentNoticeId}`
        : "http://localhost:8080/api/admin/notices"
      const method = isEditMode ? "PUT" : "POST"

      const res = await fetch(url, {
        method: method,
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        const savedNotice = await res.json()
        if (isEditMode) {
          setNotices(notices.map(n => n.id === currentNoticeId ? savedNotice : n))
          toast({ title: "Updated", description: "Notice updated successfully!" })
        } else {
          setNotices([savedNotice, ...notices])
          toast({ title: "Created", description: "Notice posted successfully!" })
        }
        setIsDialogOpen(false)
        resetForm()
      }
    } catch (e) { toast({ variant: "destructive", title: "Error", description: "Operation failed" }) } 
    finally { setSubmitting(false) }
  }

  const resetForm = () => {
    setFormData({ title: "", description: "", type: "GENERAL", publishDate: new Date().toISOString().split('T')[0] })
    setIsEditMode(false)
    setCurrentNoticeId(null)
  }

  const filteredNotices = notices.filter(n => n.title.toLowerCase().includes(searchTerm.toLowerCase()))

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div><h1 className="text-3xl font-bold tracking-tight">Notice Board</h1></div>
          <div className="flex items-center gap-2">
            <Input placeholder="Search notices..." className="w-[300px]" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm() }}>
              <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Post Notice</Button></DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader><DialogTitle>{isEditMode ? "Edit Notice" : "Post New Notice"}</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <Input placeholder="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <Select value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})}>
                      <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GENERAL">General</SelectItem>
                        <SelectItem value="WORKSHOP">Workshop</SelectItem>
                        <SelectItem value="DRIVE">Drive</SelectItem>
                        <SelectItem value="RESULT">Result</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input type="date" value={formData.publishDate} onChange={e => setFormData({...formData, publishDate: e.target.value})} />
                  </div>
                  <Textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
                <DialogFooter><Button onClick={handleSubmit} disabled={submitting}>{submitting ? <Loader2 className="animate-spin"/> : "Save"}</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-4">
          {filteredNotices.map((notice) => (
            <Card key={notice.id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-xl flex items-center gap-2">
                    {notice.title} <Badge variant="secondary">{notice.type}</Badge>
                  </CardTitle>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Calendar className="mr-1 h-3 w-3" /> {notice.publishDate}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openEditModal(notice)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(notice.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent><p className="text-sm text-muted-foreground whitespace-pre-wrap">{notice.description}</p></CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}