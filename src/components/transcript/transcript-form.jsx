"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { TranscriptInsight, fetchTranscript } from "@/lib/api";
import { Upload, FileText } from "lucide-react";

export default function TranscriptForm() {
  const [form, setForm] = useState({
    transcript: "",
    company: "",
    attendees: "",
    date: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [pollInterval, setPollInterval] = useState(null);

  useEffect(() => {
    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [pollInterval]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const startPolling = () => {
    let pollCount = 0;
    const maxPolls = 20; // 20 polls * 3 seconds = 60 seconds max
    
    const interval = setInterval(async () => {
      try {
        pollCount++;
        const response = await fetchTranscript();
        const records = response.records;

        // Sort records by created_at descending (newest first)
        const sortedRecords = records.sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );

        // Find the most recent matching record with ai_feedback
        const matchingRecord = sortedRecords.find((r) => {
          return r.company === form.company && r.ai_feedback;
        });

        if (matchingRecord) {
          setResult(matchingRecord.ai_feedback);
          clearInterval(interval);
          setLoading(false);
          setPollInterval(null);
        }

        // Stop after max polls
        if (pollCount >= maxPolls) {
          clearInterval(interval);
          setLoading(false);
          setPollInterval(null);
          if (!matchingRecord) {
            setError("Analysis is taking longer than expected. Please check the transcript list.");
          }
        }
      } catch (err) {
        console.error("Error polling:", err);
      }
    }, 3000);

    setPollInterval(interval);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      await TranscriptInsight(form);
      startPolling();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Side - Form */}
      <Card className="bg-white p-6">
        <div className="flex items-center gap-2 mb-6">
          <Upload className="w-5 h-5" />
          <h2 className="text-xl font-semibold">Upload Transcript</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company">Username</Label>
            <Input
              name="company"
              id="company"
              placeholder="Enter your username"
              onChange={handleChange}
              value={form.company}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attendees">Attendees (comma-separated)</Label>
            <Input
              name="attendees"
              id="attendees"
              placeholder="John Doe, Jane Smith, Bob Johnson"
              onChange={handleChange}
              value={form.attendees}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Meeting Date</Label>
            <Input
              name="date"
              id="date"
              type="date"
              onChange={handleChange}
              value={form.date}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="transcript">Transcript</Label>
            <Textarea
              name="transcript"
              id="transcript"
              placeholder="Paste your meeting transcript here..."
              rows={10}
              onChange={handleChange}
              value={form.transcript}
              className="resize-none"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={loading || !form.transcript || !form.company}
            className="w-full bg-black hover:bg-gray-800 text-white"
          >
            {loading ? "Analyzing..." : "Upload & Analyze"}
          </Button>
        </form>
      </Card>

      {/* Right Side - Result or Empty State */}
      <Card className="bg-white p-6 min-h-[500px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Analyzing transcript...
            </h3>
            <p className="text-sm text-gray-600">
              Please wait while we generate insights
            </p>
          </div>
        ) : result ? (
          <div className="h-full overflow-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              AI-Powered Insights
            </h3>
            <div className="whitespace-pre-wrap text-gray-700 text-sm leading-relaxed">
              {result}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <FileText className="w-16 h-16 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No insights yet
            </h3>
            <p className="text-sm text-gray-600">
              Upload your first transcript to get started!
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
