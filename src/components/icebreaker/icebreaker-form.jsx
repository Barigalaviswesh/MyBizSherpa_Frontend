'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { IcebreakerInsight, fetchIcebreaker } from '@/lib/api';
import { Loader2Icon, Users } from "lucide-react";
import Tesseract from "tesseract.js";

export function IcebreakerForm() {
  const [formData, setFormData] = useState({
    name: '',
    linkedin_bio: '',
    pitch_deck_text: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [pollInterval, setPollInterval] = useState(null);
  const [submissionTime, setSubmissionTime] = useState(null);

  useEffect(() => {
    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [pollInterval]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrLoading(true);
    setOcrProgress(0);
    setError(null);

    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Image size should be less than 5MB");
      }

      if (!file.type.startsWith('image/')) {
        throw new Error("Please upload an image file");
      }

      const { data } = await Tesseract.recognize(file, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
            setOcrProgress(Math.round(m.progress * 100));
          }
        }
      });

      const extracted = data.text.trim();

      if (extracted.length === 0) {
        throw new Error("No readable text found in the image");
      }

      setFormData(prev => ({
        ...prev,
        pitch_deck_text: prev.pitch_deck_text
          ? `${prev.pitch_deck_text}\n\n${extracted}`
          : extracted
      }));

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract text from image");
      console.error("[OCR Error]:", err);
    } finally {
      setOcrLoading(false);
      setOcrProgress(0);
      e.target.value = '';
    }
  };

  const startPolling = () => {
    if (pollInterval) {
      clearInterval(pollInterval);
    }

    const currentSubmission = new Date();
    setSubmissionTime(currentSubmission);

    const interval = setInterval(async () => {
      try {
        const response = await fetchIcebreaker();
        const records = response.records;

        const matchingRecord = records.find((r) => {
          const recordDate = new Date(r.created_at);
          return r.name === formData.name &&
            r.linkedin_bio === formData.linkedin_bio &&
            recordDate > currentSubmission;
        });

        if (matchingRecord) {
          setResult(matchingRecord.ai_result);
          clearInterval(interval);
          setIsLoading(false);
          setPollInterval(null);
        }

        if (new Date().getTime() - currentSubmission.getTime() > 30000) {
          clearInterval(interval);
          setIsLoading(false);
          setPollInterval(null);
          if (!result) {
            setError('Timed out waiting for result. Please try again.');
          }
        }
      } catch (err) {
        console.error('Error polling for results:', err);
      }
    }, 2000);

    setPollInterval(interval);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      await IcebreakerInsight(formData);
      startPolling();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate icebreaker');
      console.error('Error generating icebreaker:', err);
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Side - Form */}
      <Card className="bg-white p-6">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-semibold">LinkedIn Icebreaker Generator</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="linkedin_bio">LinkedIn Bio / About Section *</Label>
            <Textarea
              id="linkedin_bio"
              name="linkedin_bio"
              placeholder="Paste the LinkedIn 'About' section here..."
              value={formData.linkedin_bio}
              onChange={handleChange}
              className="min-h-[120px] resize-none"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">User Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Target company name (optional)"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pitch_deck_text">Role/Title</Label>
            <Input
              id="pitch_deck_text"
              name="pitch_deck_text"
              placeholder="Their role or job title (optional)"
              value={formData.pitch_deck_text}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pitch_deck_textarea">Pitch Deck / Product Info</Label>
            <Textarea
              id="pitch_deck_textarea"
              placeholder="Paste your pitch deck content, product description, or key value propositions here (optional)..."
              className="min-h-[120px] resize-none"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || ocrLoading || !formData.linkedin_bio}
            className="w-full bg-black hover:bg-gray-800 text-white"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2Icon className="h-4 w-4 animate-spin" />
                Generating...
              </span>
            ) : (
              'Generate Icebreaker'
            )}
          </Button>
        </form>
      </Card>

      {/* Right Side - Result or Empty State */}
      <Card className="bg-white p-6 flex flex-col items-center justify-center text-center min-h-[500px]">
        {result ? (
          <div className="w-full text-left">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Icebreaker</h3>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap text-gray-700">{result}</p>
            </div>
          </div>
        ) : (
          <>
            <Users className="w-16 h-16 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No icebreakers yet</h3>
            <p className="text-sm text-gray-600">Generate your first LinkedIn icebreaker to get started!</p>
          </>
        )}
      </Card>
    </div>
  );
}
