import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link";
import { FileText, Users, BarChart3, UserCircle2, Layers } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Intelligence Dashboard</h1>
          <p className="text-gray-600">Choose your analysis tool to get started</p>
        </div>

        {/* Main Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Transcript Insights Card */}
          <Card className="bg-white p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">Transcript Insights</h2>
                <p className="text-sm text-gray-600">Analyze meeting transcripts for actionable feedback</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-2">What you get:</p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Strengths and areas for improvement</li>
                <li>• Actionable recommendations</li>
                <li>• Meeting performance analysis</li>
                <li>• Team collaboration insights</li>
              </ul>
            </div>

            <div className="flex gap-2">
              <Link href="/transcript/create" className="flex-1">
                <Button className="w-full bg-black hover:bg-gray-800 text-white">
                  Get Started →
                </Button>
              </Link>
              <Link href="/transcript">
                <Button variant="outline" size="icon">
                  <BarChart3 className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </Card>

          {/* LinkedIn Icebreakers Card */}
          <Card className="bg-white p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">LinkedIn Icebreakers</h2>
                <p className="text-sm text-gray-600">Generate personalized cold outreach strategies</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-2">What you get:</p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Buying signals analysis</li>
                <li>• Smart discovery questions</li>
                <li>• Personalized pitch recommendations</li>
                <li>• Buying style assessment</li>
              </ul>
            </div>

            <div className="flex gap-2">
              <Link href="/icebreaker/create" className="flex-1">
                <Button className="w-full bg-black hover:bg-gray-800 text-white">
                  Get Started →
                </Button>
              </Link>
              <Link href="/icebreaker">
                <Button variant="outline" size="icon">
                  <UserCircle2 className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Queue Demo Banner */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 mb-6 border-2 border-purple-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Layers className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Queue System Demo</h3>
                <p className="text-sm text-gray-600">Test real-time queue processing with 5 simultaneous requests</p>
              </div>
            </div>
            <Link href="/transcript/queue-demo">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                Try Demo →
              </Button>
            </Link>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <Link href="/transcript/create" className="flex flex-col items-center text-center group">
              <div className="p-3 bg-blue-50 rounded-lg mb-3 group-hover:bg-blue-100 transition-colors">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">Upload Transcript</h4>
              <p className="text-xs text-gray-600">Analyze meeting performance</p>
            </Link>

            <Link href="/icebreaker/create" className="flex flex-col items-center text-center group">
              <div className="p-3 bg-blue-50 rounded-lg mb-3 group-hover:bg-blue-100 transition-colors">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">Generate Icebreaker</h4>
              <p className="text-xs text-gray-600">Create outreach strategy</p>
            </Link>

            <Link href="/transcript" className="flex flex-col items-center text-center group">
              <div className="p-3 bg-green-50 rounded-lg mb-3 group-hover:bg-green-100 transition-colors">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">View Insights</h4>
              <p className="text-xs text-gray-600">Browse past analyses</p>
            </Link>

            <Link href="/icebreaker" className="flex flex-col items-center text-center group">
              <div className="p-3 bg-green-50 rounded-lg mb-3 group-hover:bg-green-100 transition-colors">
                <UserCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">View Icebreakers</h4>
              <p className="text-xs text-gray-600">Browse past strategies</p>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
