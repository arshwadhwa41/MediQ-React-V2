const HF_ENDPOINT = "https://router.huggingface.co/v1/chat/completions";
const HF_MODEL = "Qwen/Qwen2.5-7B-Instruct:fastest";

export function createVoiceRecognizer({ onResult, onError, onEnd }) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError?.("Browser Speech Recognition support nahi kar raha. Chrome ya Edge use karo.");
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN"; // Hindi/English mix ke liye "hi-IN" bhi try kar sakte ho
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    onResult?.(transcript);
  };

  recognition.onerror = (event) => {
    onError?.(event.error || "Voice capture error");
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return recognition;
}

const FALLBACK_CHANDIGARH_DOCTORS = [
  {
    name: "Dr. Vikas Suri",
    spec: "Internal Medicine & General Physician",
    hospital: "PGIMER, Sector 12, Chandigarh",
    phone: "+91-172-2747585",
    rating: "4.9",
  },
  {
    name: "Dr. Amitabh Parti",
    spec: "Senior Consultant Physician",
    hospital: "Fortis Hospital, Sector 62, Mohali",
    phone: "+91-172-4692222",
    rating: "4.8",
  },
];

export async function analyzeVoiceSymptomsWithHF(spokenText) {
  const token = import.meta.env.VITE_HF_TOKEN;

  const fallbackResult = {
    condition: `Voice Concern: "${spokenText}"`,
    precautions: [
      "Hydration rakho (paani / ORS) aur adequate rest lo.",
      "Agar fever, chest pain, saans lene mein dikkat ya chakkar ho to turant hospital jao.",
      "Self-medication (khaaskar antibiotics ya painkillers bina doctor ke) avoid karo.",
    ],
    doctors: FALLBACK_CHANDIGARH_DOCTORS,
    source: "Offline / Fallback Care Guide",
  };

  if (!token) return fallbackResult;

  try {
    const response = await fetch(HF_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: HF_MODEL,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: `You are a helpful medical triage assistant for Chandigarh, India.
Given what a patient says about their health, return ONLY valid JSON (no markdown fences) in this exact shape:
{
  "condition": "short likely condition or symptom summary",
  "precautions": ["precaution 1", "precaution 2", "precaution 3", "precaution 4"],
  "doctors": [
    {
      "name": "Doctor Name",
      "spec": "Specialization",
      "hospital": "Hospital & Sector in Chandigarh/Mohali/Panchkula",
      "phone": "+91-172-XXXXXXX",
      "rating": "4.8"
    }
  ]
}
Keep precautions safe, practical, and non-diagnostic. Include 2 realistic Chandigarh/Tricity specialists.`,
          },
          {
            role: "user",
            content: `Patient voice transcript: "${spokenText}"`,
          },
        ],
      }),
    });

    if (!response.ok) return fallbackResult;

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content?.trim() || "";
    const cleaned = rawContent.replace(/^```json\s*|\s*```$/g, "");
    const parsed = JSON.parse(cleaned);

    return {
      condition: parsed.condition || fallbackResult.condition,
      precautions: Array.isArray(parsed.precautions) && parsed.precautions.length > 0
        ? parsed.precautions
        : fallbackResult.precautions,
      doctors: Array.isArray(parsed.doctors) && parsed.doctors.length > 0
        ? parsed.doctors
        : fallbackResult.doctors,
      source: "Hugging Face AI",
    };
  } catch {
    return fallbackResult;
  }
}