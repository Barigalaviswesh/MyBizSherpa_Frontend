"use client";

import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { TranscriptInsight, fetchTranscript } from "@/lib/api";
import { Upload, FileText, Clock, Loader2, CheckCircle, XCircle } from "lucide-react";

function TranscriptForm() {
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
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null); // pending, processing, completed

  // For multiple simultaneous requests
  const [multiMode, setMultiMode] = useState(false);
  const [multiJobs, setMultiJobs] = useState([]);
  const [multiLoading, setMultiLoading] = useState(false);
  const [multiPollInterval, setMultiPollInterval] = useState(null);

  useEffect(() => {
    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
      if (multiPollInterval) {
        clearInterval(multiPollInterval);
      }
    };
  }, [pollInterval, multiPollInterval]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createMultiJobs = () => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: null,
      name: `Request ${i + 1}`,
      company: form.company || `test-user-${i + 1}`,
      attendees: form.attendees || "John, Sarah, Mike",
      date: form.date || new Date().toISOString().split("T")[0],
      transcript: form.transcript || `John: Good morning everyone, thanks for joining today's meeting.
Sarah: Happy to be here. Let's discuss the Q4 roadmap.
Mike: I think we should prioritize the mobile app features.
John: Agreed. Sarah, what's your take on the timeline?
Sarah: I believe we can deliver by end of November if we start now.`,
      status: "pending",
      result: null,
      submittedAt: new Date().toISOString(),
    }));
  };

  const startMultiPolling = (jobsToTrack) => {
    let pollCount = 0;
    const maxPolls = 100; // 100 polls * 2 seconds = 200 seconds

    const interval = setInterval(async () => {
      try {
        pollCount++;
        const response = await fetchTranscript();
        const records = response.records;

        setMultiJobs((prevJobs) => {
          const updatedJobs = prevJobs.map((job) => {
            const match = records.find((r) => r.job_id === job.id);
            if (match) {
              return {
                ...job,
                status: match.status,
                result: match.ai_feedback,
              };
            }
            return job;
          });

          // Check if all jobs are completed or failed
          const allDone = updatedJobs.every(
            (job) => job.status === "completed" || job.status === "failed"
          );
          if (allDone && updatedJobs.length > 0) {
            setMultiLoading(false);
            clearInterval(interval);
            setMultiPollInterval(null);
          }

          return updatedJobs;
        });

        // Stop after max polls
        if (pollCount >= maxPolls) {
          clearInterval(interval);
          setMultiLoading(false);
          setMultiPollInterval(null);
        }
      } catch (error) {
        console.error("Error polling multi jobs:", error);
      }
    }, 2000); // Poll every 2 seconds

    setMultiPollInterval(interval);
  };

  const startPolling = (jobIdToTrack) => {
    let pollCount = 0;
    const maxPolls = 50; // 50 polls * 2 seconds = 100 seconds
    
    const interval = setInterval(async () => {
      try {
        pollCount++;
        const response = await fetchTranscript();
        const records = response.records;

        // Find the job by job_id
        const matchingRecord = records.find((r) => r.job_id === jobIdToTrack);

        if (matchingRecord) {
          // Update status
          setStatus(matchingRecord.status);

          // If completed, show result
          if (matchingRecord.status === "completed" && matchingRecord.ai_feedback) {
            setResult(matchingRecord.ai_feedback);
            clearInterval(interval);
            setLoading(false);
            setPollInterval(null);
          }

          // If failed, show error
          if (matchingRecord.status === "failed") {
            setError("Analysis failed. Please try again.");
            clearInterval(interval);
            setLoading(false);
            setPollInterval(null);
          }
        }

        // Stop after max polls
        if (pollCount >= maxPolls) {
          clearInterval(interval);
          setLoading(false);
          setPollInterval(null);
          if (!matchingRecord || matchingRecord.status !== "completed") {
            setError("Analysis is taking longer than expected. Please check the transcript list.");
          }
        }
      } catch (err) {
        console.error("Error polling:", err);
      }
    }, 2000); // Poll every 2 seconds for faster updates

    setPollInterval(interval);
  };

  const handleMultiSubmit = async () => {
    setMultiLoading(true);
    setError(null);
    setMultiJobs([]);
    setMultiMode(true);

    const newJobs = createMultiJobs();
    setMultiJobs(newJobs);

    // Submit all 5 requests sequentially to ensure proper tracking
    const results = [];
    for (let index = 0; index < newJobs.length; index++) {
      const job = newJobs[index];

      try {
        console.log(`🚀 Submitting job ${index + 1} for company: ${job.company}`);
        const response = await TranscriptInsight({
          company: job.company,
          attendees: job.attendees,
          date: job.date,
          transcript: job.transcript,
        });

        console.log(`✅ Job ${index + 1} (${job.company}) submitted successfully with ID: ${response.job_id}`);

        // Update job with ID from response
        setMultiJobs((prev) =>
          prev.map((j, i) =>
            i === index ? { ...j, id: response.job_id } : j
          )
        );
        results.push({ success: true, index, jobId: response.job_id });
      } catch (error) {
        console.error(`❌ Error submitting job ${index + 1} (${job.company}):`, error);
        setMultiJobs((prev) =>
          prev.map((j, i) =>
            i === index ? { ...j, status: "failed" } : j
          )
        );
        results.push({ success: false, index, error: error.message });
      }
    }

    console.log(`📊 Submission complete. Results:`, results);
    startMultiPolling(newJobs);
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setStatus("pending");
    setJobId(null);

    try {
      const response = await TranscriptInsight(form);
      const returnedJobId = response.job_id;
      setJobId(returnedJobId);
      startPolling(returnedJobId);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      setStatus(null);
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

          <div className="space-y-3">
            <Button
              type="submit"
              disabled={loading || multiLoading || !form.transcript || !form.company}
              className="w-full bg-black hover:bg-gray-800 text-white"
            >
              {loading ? "Analyzing..." : "Upload & Analyze"}
            </Button>

            <div className="flex items-center gap-2">
              <div className="flex-1 border-t border-gray-300"></div>
              <span className="text-sm text-gray-500 bg-white px-2">or</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            <Button
              type="button"
              onClick={handleMultiSubmit}
              disabled={loading || multiLoading}
              variant="outline"
              className="w-full border-2 border-blue-200 hover:border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              {multiLoading ? "Processing 5 Requests..." : "Test Queue: Send 5 Simultaneous Requests"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Right Side - Result or Status */}
      <Card className="bg-white p-6 min-h-[500px]">
        {multiMode ? (
          /* Multi-job status display */
          <div className="h-full">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Queue Test: 5 Simultaneous Requests
                </h3>
              </div>
              <Button
                onClick={() => {
                  setMultiMode(false);
                  setMultiJobs([]);
                  setMultiLoading(false);
                  if (multiPollInterval) {
                    clearInterval(multiPollInterval);
                    setMultiPollInterval(null);
                  }
                }}
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-gray-700"
              >
                Back to Form
              </Button>
            </div>

            {multiJobs.length > 0 ? (
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {multiJobs.map((job, index) => (
                  <div
                    key={index}
                    className={`p-4 border-2 rounded-lg transition-all ${getStatusColor(
                      job.status
                    )}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">{getStatusIcon(job.status)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="text-sm font-semibold">{job.name}</h4>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(
                              job.status
                            )}`}
                          >
                            {job.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mb-1">
                          Company: {job.company}
                        </p>
                        <p className="text-xs text-gray-500">
                          Job ID: {job.id || "Submitting..."}
                        </p>

                        {job.status === "processing" && (
                          <div className="mt-2 p-2 bg-blue-50 rounded">
                            <p className="text-xs text-blue-700">
                              ⏳ Processing with 1-minute delay...
                            </p>
                          </div>
                        )}

                        {job.status === "completed" && job.result && (
                          <div className="mt-2 p-2 bg-green-50 rounded">
                            <p className="text-xs text-green-900 font-medium mb-1">
                              Analysis Complete
                            </p>
                            <p className="text-xs text-green-800 whitespace-pre-wrap line-clamp-2">
                              {job.result}
                            </p>
                          </div>
                        )}

                        {job.status === "failed" && (
                          <div className="mt-2 p-2 bg-red-50 rounded">
                            <p className="text-xs text-red-700">
                              ❌ Processing failed
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                <p className="text-sm text-gray-600">Submitting requests...</p>
              </div>
            )}
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            {/* Status Display */}
            {status === "pending" && (
              <>
                <Clock className="w-16 h-16 text-yellow-500 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Pending
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Your request is queued and waiting to be processed
                </p>
                <div className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                  STATUS: PENDING
                </div>
                {jobId && (
                  <p className="text-xs text-gray-500 mt-3">
                    Job ID: {jobId}
                  </p>
                )}
              </>
            )}

            {status === "processing" && (
              <>
                <Loader2 className="w-16 h-16 text-blue-500 mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Processing
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  AI is analyzing your transcript (includes 1-minute delay)
                </p>
                <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                  STATUS: PROCESSING
                </div>
                {jobId && (
                  <p className="text-xs text-gray-500 mt-3">
                    Job ID: {jobId}
                  </p>
                )}
                <div className="mt-6 w-full max-w-xs">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 animate-pulse" style={{ width: "60%" }}></div>
                  </div>
                </div>
              </>
            )}

            {!status && (
              <>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Submitting...
                </h3>
                <p className="text-sm text-gray-600">
                  Sending your request
                </p>
              </>
            )}
          </div>
        ) : result ? (
          <div className="h-full overflow-auto">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900">
                Analysis Complete
              </h3>
            </div>
            <div className="mb-4">
              <div className="px-4 py-2 bg-green-100 text-green-800 rounded-full text-xs font-medium inline-block">
                STATUS: COMPLETED
              </div>
            </div>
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

export default dynamic(() => Promise.resolve(TranscriptForm), { ssr: false });
