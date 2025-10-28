'use client';

import { useEffect, useState } from "react";
import { fetchIcebreaker } from "@/lib/api";
import IcebreakerList from "@/components/icebreaker/icebreaker-list";
import { Loader2Icon, ArrowLeft, Users, Plus } from "lucide-react";
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function IcebreakerListPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadIcebreakers() {
      try {
        const data = await fetchIcebreaker();
        setRecords(data.records);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error fetching records");
      } finally {
        setLoading(false);
      }
    }

    loadIcebreakers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">LinkedIn Icebreakers</h1>
          </div>
          <Link href="/icebreaker/create">
            <Button className="bg-black hover:bg-gray-800 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Icebreaker
            </Button>
          </Link>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-gray-500">
            <Loader2Icon className="h-5 w-5 animate-spin" />
            Loading...
          </div>
        )}

        {error && <p className="text-red-500">{error}</p>}

        {!loading && records.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No icebreakers found.</p>
            <Link href="/icebreaker/create">
              <Button className="mt-4 bg-black hover:bg-gray-800 text-white">
                Create Your First Icebreaker
              </Button>
            </Link>
          </div>
        )}

        {!loading && records.length > 0 && (
          <IcebreakerList data={records} />
        )}
      </div>
    </div>
  );
}
