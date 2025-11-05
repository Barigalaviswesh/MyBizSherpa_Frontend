"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TranscriptInsight, fetchTranscript } from "@/lib/api";
import { Clock, CheckCircle, Loader2, XCircle } from "lucide-react";

export default function QueueDemoPage() {
  const [jobs, setJobs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  // Sample transcript data
  const sampleTranscript = `John: Good morning everyone, thanks for joining today's meeting.
Sarah: Happy to be here. Let's discuss the Q4 roadmap.
Mike: I think we should prioritize the mobile app features.
John: Agreed. Sarah, what's your take on the timeline?
Sarah: I believe we can deliver by end of November if we start now.`;

  const createJob = (index) => ({
    id: null,
    name: `Request ${index + 1}`,
    company: `test-company-${index + 1}`,
    attendees: "John, Sarah, Mike",
    date: new Date().toISOString().split("T")[0],
    transcript: sampleTranscript,
    status: "pending",
    result: null,
    submittedAt: new Date().toISOString(),
  });

  const triggerFiveRequests = async () => {
    setIsRunning(true);
    const newJobs = Array.from({ length: 5 }, (_, i) => createJob(i));
    setJobs(newJobs);

    // Submit requests sequentially to ensure proper queue order
    for (let index = 0; index < newJobs.length; index++) {
      const job = newJobs[index];
      try {
        console.log(`Submitting ${job.company}...`);
        const response = await TranscriptInsight({
          company: job.company,
          attendees: job.attendees,
          date: job.date,
          transcript: job.transcript,
        });

        // Update job with ID from response
        setJobs((prev) =>
          prev.map((j, i) =>
            i === index ? { ...j, id: response.job_id } : j
          )
        );
        
        // Small delay to ensure proper ordering
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error submitting job ${index + 1}:`, error);
        setJobs((prev) =>
          prev.map((j, i) =>
            i === index ? { ...j, status: "failed" } : j
          )
        );
      }
    }
  };

  // Poll for status updates
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetchTranscript();
        const records = response.records;

        setJobs((prevJobs) =>
          prevJobs.map((job) => {
            const match = records.find((r) => r.job_id === job.id);
            if (match) {
              return {
                ...job,
                status: match.status,
                result: match.ai_feedback,
              };
            }
            return job;
          })
        );

        // Check if all jobs are completed or failed
        const allDone = jobs.every(
          (job) => job.status === "completed" || job.status === "failed"
        );
        if (allDone && jobs.length > 0) {
          setIsRunning(false);
        }
      } catch (error) {
        console.error("Error polling status:", error);
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [isRunning, jobs]);

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case "processing":
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "failed":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "processing":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "completed":
        return "bg-green-100 text-green-800 border-green-300";
      case "failed":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Queue Demo - Real-Time Status Tracking
          </h1>
          <p className="text-gray-600">
            Test the queue system by triggering 5 transcript analysis requests
            simultaneously. Each request has a 1-minute artificial delay.
          </p>
        </div>

        <Card className="bg-white p-6 mb-6">
          <Button
            onClick={triggerFiveRequests}
            disabled={isRunning}
            className="w-full bg-black hover:bg-gray-800 text-white py-6 text-lg"
          >
            {isRunning
              ? "Processing Requests..."
              : "Trigger 5 Simultaneous Requests"}
          </Button>
        </Card>

        {jobs.length > 0 && (
          <div className="space-y-4">
            {jobs.map((job, index) => (
              <Card
                key={index}
                className={`p-6 border-2 transition-all ${getStatusColor(
                  job.status
                )}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">{getStatusIcon(job.status)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{job.name}</h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(
                            job.status
                          )}`}
                        >
                          {job.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        Company: {job.company}
                      </p>
                      <p className="text-xs text-gray-500">
                        Job ID: {job.id || "Submitting..."}
                      </p>
                      <p className="text-xs text-gray-500">
                        Submitted: {new Date(job.submittedAt).toLocaleTimeString()}
                      </p>

                      {job.status === "processing" && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-md">
                          <p className="text-sm text-blue-700">
                            ⏳ Processing with 1-minute delay...
                          </p>
                        </div>
                      )}

                      {job.status === "completed" && job.result && (
                        <div className="mt-3 p-3 bg-green-50 rounded-md">
                          <p className="text-xs text-green-900 font-medium mb-1">
                            AI Analysis Result:
                          </p>
                          <p className="text-xs text-green-800 whitespace-pre-wrap line-clamp-3">
                            {job.result}
                          </p>
                        </div>
                      )}

                      {job.status === "failed" && (
                        <div className="mt-3 p-3 bg-red-50 rounded-md">
                          <p className="text-sm text-red-700">
                            ❌ Processing failed
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {jobs.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-gray-500">
              Click the button above to start the queue demo
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
