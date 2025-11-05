'use client';

import { useEffect, useState } from 'react';
import { fetchTranscript } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Loader2, FileText, Calendar, Users, Copy, Check, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TranscriptList() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetchTranscript();
        // Sort by created_at descending (newest first)
        const sorted = res.records.sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );
        setRecords(sorted);
      } catch (err) {
        console.error("Failed to fetch transcripts", err);
      } finally {
        setLoading(false);
      }
    }
    load();

    // Auto-refresh every 3 seconds to show real-time status updates
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
            <Clock className="w-3 h-3" />
            <span>PENDING</span>
          </div>
        );
      case "processing":
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>PROCESSING</span>
          </div>
        );
      case "completed":
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            <span>COMPLETED</span>
          </div>
        );
      case "failed":
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
            <XCircle className="w-3 h-3" />
            <span>FAILED</span>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="text-gray-500 flex gap-2 items-center justify-center py-12">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading transcripts...</span>
      </div>
    );
  }

  if (!records.length) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 text-lg">No transcripts found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {records.map((record, idx) => (
        <Card key={idx} className="bg-white p-6 hover:shadow-lg transition-shadow">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">{record.company}</h3>
                  {record.status && getStatusBadge(record.status)}
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{record.attendees.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{record.date}</span>
                  </div>
                </div>
                {record.job_id && (
                  <p className="text-xs text-gray-500 mt-1">Job ID: {record.job_id}</p>
                )}
              </div>
            </div>

            {/* Transcript */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900 text-sm">Transcript</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(record.transcript, `transcript-${idx}`)}
                  className="h-7 text-xs"
                >
                  {copiedId === `transcript-${idx}` ? (
                    <><Check className="w-3 h-3 mr-1" /> Copied</>
                  ) : (
                    <><Copy className="w-3 h-3 mr-1" /> Copy</>
                  )}
                </Button>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{record.transcript}</p>
            </div>

            {/* AI Feedback */}
            {record.ai_feedback ? (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-blue-900 text-sm">AI-Powered Insights</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(record.ai_feedback, `feedback-${idx}`)}
                    className="h-7 text-xs"
                  >
                    {copiedId === `feedback-${idx}` ? (
                      <><Check className="w-3 h-3 mr-1" /> Copied</>
                    ) : (
                      <><Copy className="w-3 h-3 mr-1" /> Copy</>
                    )}
                  </Button>
                </div>
                <p className="text-sm text-blue-900 whitespace-pre-wrap leading-relaxed">{record.ai_feedback}</p>
              </div>
            ) : (
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                <p className="text-sm text-gray-600">
                  {record.status === "processing" ? "⏳ Analysis in progress..." : "⏳ Waiting for analysis..."}
                </p>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
