import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Target, Award, Users } from "lucide-react"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C] text-white">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-gray-400 hover:text-white hover:bg-gray-800">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
          About Us
        </h1>
        
        <p className="text-xl text-gray-300 mb-12 leading-relaxed">
          The Training & Placement Cell is dedicated to bridging the gap between academia and industry. 
          Our mission is to provide students with the best career opportunities while helping organizations 
          find the talent they need to drive innovation.
        </p>

        <div className="grid gap-8 md:grid-cols-3 mb-16">
          <div className="p-6 rounded-lg bg-[#111827] border border-gray-800">
            <Target className="h-8 w-8 text-blue-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Our Mission</h3>
            <p className="text-gray-400 text-sm">To achieve 100% placement for eligible students by providing world-class training and exposure.</p>
          </div>
          <div className="p-6 rounded-lg bg-[#111827] border border-gray-800">
            <Award className="h-8 w-8 text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Excellence</h3>
            <p className="text-gray-400 text-sm">We maintain high standards in our training modules, ensuring students are industry-ready from day one.</p>
          </div>
          <div className="p-6 rounded-lg bg-[#111827] border border-gray-800">
            <Users className="h-8 w-8 text-purple-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Network</h3>
            <p className="text-gray-400 text-sm">A vast network of 500+ alumni and 50+ recruiting partners across the globe.</p>
          </div>
        </div>

        <div className="space-y-6 text-gray-300">
          <h2 className="text-2xl font-bold text-white">Message from the TPO</h2>
          <p>
            "We believe that every student has unique potential. Our goal isn't just to find you a job, 
            but to help you build a career. Through rigorous aptitude training, mock interviews, and 
            industry workshops, we prepare you for the challenges of the corporate world."
          </p>
          <p className="italic text-gray-500">- Dr. Ayush, Head of T&P Cell</p>
        </div>
      </div>
    </div>
  )
}