import { IcebreakerPayload, IcebreakerResponse, TranscriptPayload, TranscriptResponse } from "../../types/index";
import { API_BASE_URL } from "./config";

export const TranscriptInsight = async (data: TranscriptPayload): Promise<TranscriptResponse> => {
  // Handle both string and array formats for attendees
  let attendeesArray;
  if (Array.isArray(data.attendees)) {
    attendeesArray = data.attendees;
  } else if (typeof data.attendees === 'string') {
    attendeesArray = data.attendees.split(',').map(a => a.trim()).filter(a => a !== '');
  } else {
    attendeesArray = [];
  }

  const formattedData = {
    ...data,
    attendees: attendeesArray
  };

  console.log(`🌐 Making API request to: ${API_BASE_URL}/api/transcript`);
  console.log(`📦 Request data:`, { company: data.company, attendeesCount: attendeesArray.length, date: data.date });

  const res = await fetch(`${API_BASE_URL}/api/transcript`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formattedData),
  });

  console.log(`📡 Response status: ${res.status}`);

  if (!res.ok) {
    const error = await res.text();
    console.error(`❌ API Error:`, error);
    throw new Error(`Failed to fetch transcript insight: ${error}`);
  }

  const responseData = await res.json();
  console.log(`✅ API Success:`, { job_id: responseData.job_id });

  return responseData;
};



export const IcebreakerInsight = async (data: IcebreakerPayload): Promise<IcebreakerResponse> => {
  const res = await fetch(`${API_BASE_URL}/api/icebreaker`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to generate icebreaker: ${error}`);
  }

  return res.json();
};
  
  

// Icebreaker GET
export const fetchIcebreaker = async () => {
  const res = await fetch(`${API_BASE_URL}/api/icebreaker`);

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to fetch icebreaker records: ${error}`);
  }

  return res.json(); // returns: { message: "...", records: [...] }
};

// Transcript GET
export const fetchTranscript = async () => {
  const res = await fetch(`${API_BASE_URL}/api/transcript`);

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to fetch transcript records: ${error}`);
  }

  return res.json(); // returns: { message: "...", records: [...] }
};
