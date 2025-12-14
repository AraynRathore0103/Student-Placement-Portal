"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Code, Download, FileText, Lightbulb, PenTool, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

// --- Types ---
interface Resource {
  id: number
  title: string
  description: string
  type: string // e.g., "APTITUDE", "TECHNICAL", "INTERVIEW"
  url: string
  uploadedAt: string
}

export default function ResourcesPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [resources, setResources] = useState<Resource[]>([])

  // 1. Fetch Resources
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const res = await fetch("http://localhost:8080/api/resources", {
          headers: { "Authorization": `Bearer ${token}` }
        })

        if (res.ok) {
          const data = await res.json()
          setResources(data)
        } else {
          console.error("Failed to fetch resources")
        }
      } catch (error) {
        console.error(error)
        toast({ variant: "destructive", title: "Error", description: "Could not load resources" })
      } finally {
        setLoading(false)
      }
    }

    fetchResources()
  }, [toast])

  // 2. Handle Download
  const handleDownload = async (resource: Resource) => {
    try {
      const token = localStorage.getItem("token")
      
      // We fetch the file as a blob to handle auth headers if needed
      // (Though your download endpoint might be public, adding auth is safer)
      const res = await fetch(resource.url, {
        headers: { "Authorization": `Bearer ${token}` }
      })

      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        // Extract filename from URL or use title
        a.download = `${resource.title}.pdf` 
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        toast({ variant: "destructive", title: "Error", description: "Download failed" })
      }
    } catch (error) {
      console.error(error)
    }
  }

  // Helper to filter resources by type (Case insensitive)
  const getResourcesByType = (type: string) => {
    return resources.filter(r => r.type && r.type.toUpperCase() === type.toUpperCase())
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resources</h1>
          <p className="text-muted-foreground">Access preparation materials and practice tests</p>
        </div>

        <Tabs defaultValue="APTITUDE" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="APTITUDE">
              <PenTool className="mr-2 h-4 w-4" />
              Aptitude
            </TabsTrigger>
            <TabsTrigger value="TECHNICAL">
              <Code className="mr-2 h-4 w-4" />
              Technical
            </TabsTrigger>
            <TabsTrigger value="INTERVIEW">
              <Lightbulb className="mr-2 h-4 w-4" />
              Interview
            </TabsTrigger>
          </TabsList>

          {/* Render Content for each Tab */}
          {["APTITUDE", "TECHNICAL", "INTERVIEW"].map((tabValue) => (
            <TabsContent key={tabValue} value={tabValue} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {getResourcesByType(tabValue).length === 0 ? (
                  <div className="col-span-full flex h-[200px] items-center justify-center rounded-md border border-dashed">
                    <p className="text-muted-foreground">No resources found in this category.</p>
                  </div>
                ) : (
                  getResourcesByType(tabValue).map((resource) => (
                    <Card key={resource.id} className="flex flex-col h-full">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg line-clamp-1" title={resource.title}>
                              {resource.title}
                            </CardTitle>
                            <CardDescription className="line-clamp-2 mt-1">
                              {resource.description}
                            </CardDescription>
                          </div>
                          <Badge variant="secondary">{resource.type}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <div className="flex items-center text-sm text-muted-foreground mt-2">
                          <BookOpen className="mr-1 h-4 w-4" />
                          <span>PDF Document</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Uploaded: {new Date(resource.uploadedAt).toLocaleDateString()}
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          className="w-full" 
                          variant="outline" 
                          onClick={() => handleDownload(resource)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </DashboardLayout>
  )
}