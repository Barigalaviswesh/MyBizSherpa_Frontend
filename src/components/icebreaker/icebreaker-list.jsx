'use client';

import { useState } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check, User, Briefcase } from "lucide-react";

export default function IcebreakerList({ data }) {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {data.map((record, idx) => (
        <Card key={record.id || idx} className="bg-white p-6 hover:shadow-lg transition-shadow">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{record.name}</h3>
                {record.pitch_deck_text && (
                  <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                    <Briefcase className="w-4 h-4" />
                    <span>{record.pitch_deck_text}</span>
                  </div>
                )}
              </div>
            </div>

            {/* LinkedIn Bio */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-4 h-4 text-gray-600" />
                <h4 className="font-semibold text-gray-900 text-sm">LinkedIn Bio</h4>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{record.linkedin_bio}</p>
            </div>

            {/* AI Insight */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-green-900 text-sm">Generated Icebreaker</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(record.ai_result, record.id || idx)}
                  className="h-7 text-xs"
                >
                  {copiedId === (record.id || idx) ? (
                    <><Check className="w-3 h-3 mr-1" /> Copied</>
                  ) : (
                    <><Copy className="w-3 h-3 mr-1" /> Copy</>
                  )}
                </Button>
              </div>
              <p className="text-sm text-green-900 whitespace-pre-wrap leading-relaxed">{record.ai_result}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
