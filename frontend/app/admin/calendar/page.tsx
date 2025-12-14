"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, Clock, MapPin, Plus, Briefcase, Bell, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"

// --- Interfaces ---
interface Job {
  id: number
  companyName: string
  title: string
  location: string
  deadline: string 
}

interface Notice {
  id: number
  title: string
  description: string
  type: string
  publishDate: string
}

interface CalendarEvent {
  id: string
  title: string
  subtitle: string
  type: "JOB_DEADLINE" | "NOTICE"
  date: Date
  description: string
  location?: string
}

export default function AdminCalendarPage() {
  const { toast } = useToast()
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  // 1. Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const headers = { "Authorization": `Bearer ${token}` }

        const [jobsRes, noticesRes] = await Promise.all([
          fetch("http://localhost:8080/api/jobs", { headers }), // Or create a specific admin endpoint if needed
          fetch("http://localhost:8080/api/notices", { headers })
        ])

        const jobsData: Job[] = jobsRes.ok ? await jobsRes.json() : []
        const noticesData: Notice[] = noticesRes.ok ? await noticesRes.json() : []

        const mappedEvents: CalendarEvent[] = []

        // Map Jobs
        jobsData.forEach(job => {
          if (job.deadline) {
            mappedEvents.push({
              id: `job-${job.id}`,
              title: `Deadline: ${job.title}`,
              subtitle: job.companyName,
              type: "JOB_DEADLINE",
              date: new Date(job.deadline),
              description: `Application deadline for ${job.title}. Location: ${job.location}`,
              location: job.location
            })
          }
        })

        // Map Notices
        noticesData.forEach(notice => {
          if (notice.publishDate) {
            mappedEvents.push({
              id: `notice-${notice.id}`,
              title: notice.title,
              subtitle: notice.type,
              type: "NOTICE",
              date: new Date(notice.publishDate),
              description: notice.description
            })
          }
        })

        setEvents(mappedEvents)
      } catch (error) {
        console.error(error)
        toast({ variant: "destructive", title: "Error", description: "Failed to load calendar." })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  // Filter Helpers
  const todayEvents = events.filter((event) => date && event.date.toDateString() === date.toDateString())
  const upcomingEvents = events
    .filter((event) => event.date >= new Date())
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 10)

  const isDayWithEvent = (day: Date) => {
    return events.some((event) => event.date.toDateString() === day.toDateString())
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary"/></div>

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Master Calendar</h1>
            <p className="text-muted-foreground">Overview of all placement activities and deadlines</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/notices">
                <Button variant="outline"><Plus className="mr-2 h-4 w-4"/> Add Event (Notice)</Button>
            </Link>
            <Link href="/admin/companies">
                <Button><Plus className="mr-2 h-4 w-4"/> Add Job Deadline</Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          {/* Calendar View */}
          <Card className="md:col-span-1 lg:col-span-3">
            <CardHeader>
              <CardTitle>Schedule</CardTitle>
              <CardDescription>Select a date to view details</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border"
                modifiers={{ event: (date) => isDayWithEvent(date) }}
                modifiersStyles={{
                  event: {
                    fontWeight: "bold",
                    backgroundColor: "hsl(var(--primary) / 0.1)",
                    color: "hsl(var(--primary))",
                    borderRadius: "0",
                  },
                }}
              />
            </CardContent>
          </Card>

          {/* Event List */}
          <Card className="md:col-span-1 lg:col-span-4">
            <CardHeader>
              <CardTitle>Events</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="selected">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="selected">Selected Date</TabsTrigger>
                  <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                </TabsList>
                
                <TabsContent value="selected" className="space-y-4 pt-4">
                  {todayEvents.length === 0 ? (
                    <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed text-muted-foreground">
                      No events scheduled for this date.
                    </div>
                  ) : (
                    todayEvents.map(event => (
                      <div 
                        key={event.id} 
                        className="flex items-center justify-between border-b pb-4 cursor-pointer hover:bg-muted/50 p-2 rounded"
                        onClick={() => setSelectedEvent(event)}
                      >
                        <div className="space-y-1">
                          <p className="font-medium flex items-center gap-2">
                            {event.type === "JOB_DEADLINE" ? <Briefcase className="h-4 w-4 text-blue-500"/> : <Bell className="h-4 w-4 text-amber-500"/>}
                            {event.title}
                          </p>
                          <p className="text-sm text-muted-foreground">{event.subtitle}</p>
                        </div>
                        <Badge variant="outline">{event.type === "JOB_DEADLINE" ? "Deadline" : "Notice"}</Badge>
                      </div>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="upcoming" className="space-y-4 pt-4">
                  {upcomingEvents.map(event => (
                    <div 
                        key={event.id} 
                        className="flex items-center justify-between border-b pb-4 cursor-pointer hover:bg-muted/50 p-2 rounded"
                        onClick={() => setSelectedEvent(event)}
                      >
                        <div className="space-y-1">
                          <p className="font-medium flex items-center gap-2">
                            {event.type === "JOB_DEADLINE" ? <Briefcase className="h-4 w-4 text-blue-500"/> : <Bell className="h-4 w-4 text-amber-500"/>}
                            {event.title}
                          </p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3"/> {event.date.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Details Dialog */}
        <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedEvent?.title}</DialogTitle>
              <DialogDescription>{selectedEvent?.subtitle}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-2 text-sm">
                <CalendarIcon className="h-4 w-4 text-muted-foreground"/>
                <span className="font-medium">Date:</span> {selectedEvent?.date.toDateString()}
              </div>
              {selectedEvent?.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground"/>
                  <span className="font-medium">Location:</span> {selectedEvent.location}
                </div>
              )}
              <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-md">
                {selectedEvent?.description}
              </div>
            </div>
            <DialogFooter>
                <Button onClick={() => setSelectedEvent(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}