import { IcebreakerForm } from "@/components/icebreaker/icebreaker-form";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users } from 'lucide-react';

export default function CreateIcebreakerPage() {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-6 h-6 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">LinkedIn Icebreakers</h1>
            </div>
            <p className="text-gray-600">Generate personalized cold outreach strategies based on LinkedIn profiles</p>
          </div>

          <IcebreakerForm />
        </div>
      </div>
    );
  }
