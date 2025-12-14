"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, MapPin, Briefcase, Bell, Loader2, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"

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

export default function CalendarPage() {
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

        const headers = { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }

        console.log("Fetching Calendar Data...")

        const [jobsRes, noticesRes] = await Promise.all([
          fetch("http://localhost:8080/api/jobs", { headers }),
          fetch("http://localhost:8080/api/notices", { headers })
        ])

        const jobsData: Job[] = jobsRes.ok ? await jobsRes.json() : []
        const noticesData: Notice[] = noticesRes.ok ? await noticesRes.json() : []

        console.log("Raw Jobs:", jobsData)
        console.log("Raw Notices:", noticesData)

        const mappedEvents: CalendarEvent[] = []

        // Map Jobs
        jobsData.forEach(job => {
          if (job.deadline) {
            // Robust Date Parsing
            const jobDate = new Date(job.deadline)
            if (!isNaN(jobDate.getTime())) { // Check if valid date
                mappedEvents.push({
                  id: `job-${job.id}`,
                  title: `Deadline: ${job.title}`,
                  subtitle: job.companyName,
                  type: "JOB_DEADLINE",
                  date: jobDate,
                  description: `Application deadline for ${job.title}. Location: ${job.location}`,
                  location: job.location
                })
            }
          }
        })

        // Map Notices
        noticesData.forEach(notice => {
          if (notice.publishDate) {
            const noticeDate = new Date(notice.publishDate)
            if (!isNaN(noticeDate.getTime())) {
                mappedEvents.push({
                  id: `notice-${notice.id}`,
                  title: notice.title,
                  subtitle: notice.type,
                  type: "NOTICE",
                  date: noticeDate,
                  description: notice.description
                })
            }
          }
        })

        console.log("Mapped Events:", mappedEvents)
        setEvents(mappedEvents)

      } catch (error) {
        console.error("Calendar Error:", error)
        toast({ variant: "destructive", title: "Error", description: "Failed to load events." })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  // Helpers
  const todayEvents = events.filter((event) => 
    date && event.date.toDateString() === date.toDateString()
  )
  
  const upcomingEvents = events
    .filter((event) => event.date >= new Date(new Date().setHours(0,0,0,0))) // Future events
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  const isDayWithEvent = (day: Date) => {
    return events.some((event) => event.date.toDateString() === day.toDateString())
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary"/></div>

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
            <p className="text-muted-foreground">Keep track of deadlines and notices</p>
            </div>
            <Badge variant="outline" className="h-8 px-3">
                <Info className="w-3 h-3 mr-2" />
                {events.length} Events Found
            </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          {/* Calendar Widget */}
          <Card className="md:col-span-1 lg:col-span-3">
            <CardHeader>
              <CardTitle>Schedule</CardTitle>
              <CardDescription>
                Dates with events have a <span className="text-red-500 font-bold">red dot</span>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border shadow-sm"
                modifiers={{ event: (d) => isDayWithEvent(d) }}
                modifiersStyles={{
                  event: {
                    borderBottom: "2px solid red", // Much more visible style
                    fontWeight: "bold",
                  },
                }}
              />
            </CardContent>
          </Card>

          {/* Events List */}
          <Card className="md:col-span-1 lg:col-span-4">
            <CardHeader>
              <CardTitle>Events</CardTitle>
              <CardDescription>
                {date ? `Events for ${date.toLocaleDateString()}` : "Select a date"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="upcoming">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="selected">Selected Date</TabsTrigger>
                  <TabsTrigger value="upcoming">All Upcoming</TabsTrigger>
                </TabsList>
                
                <TabsContent value="selected" className="space-y-4 pt-4">
                  {todayEvents.length === 0 ? (
                    <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed text-muted-foreground text-sm">
                      No events on this specific date.
                    </div>
                  ) : (
                    todayEvents.map((event) => (
                      <EventCard key={event.id} event={event} onClick={() => setSelectedEvent(event)} />
                    ))
                  )}
                </TabsContent>

                <TabsContent value="upcoming" className="space-y-4 pt-4 max-h-[400px] overflow-y-auto">
                  {upcomingEvents.length === 0 ? (
                     <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed text-muted-foreground text-sm">
                     No upcoming events found.
                   </div>
                  ) : (
                    upcomingEvents.map((event) => (
                      <EventCard key={event.id} event={event} onClick={() => setSelectedEvent(event)} />
                    ))
                  )}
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
                    <span className="font-medium">Date:</span> 
                    {selectedEvent?.date && selectedEvent.date.toDateString()}
                </div>
                {selectedEvent?.location && (
                    <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground"/>
                    <span className="font-medium">Location:</span> {selectedEvent.location}
                    </div>
                )}
                <div className="p-3 bg-muted rounded-md text-sm">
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

function EventCard({ event, onClick }: { event: CalendarEvent, onClick: () => void }) {
  return (
    <Card className="cursor-pointer hover:bg-muted/50 transition-colors border shadow-sm" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="font-medium flex items-center gap-2 text-sm">
              {event.type === "JOB_DEADLINE" ? <Briefcase className="h-4 w-4 text-blue-500" /> : <Bell className="h-4 w-4 text-amber-500" />}
              {event.title}
            </h3>
            <p className="text-xs text-muted-foreground">{event.subtitle}</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {event.date.toLocaleDateString()}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}