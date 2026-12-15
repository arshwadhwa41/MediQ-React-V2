const HF_ENDPOINT = "https://router.huggingface.co/v1/chat/completions";
const HF_VISION_MODEL = "Qwen/Qwen2.5-VL-7B-Instruct";

const FALLBACK_CHANDIGARH_DOCTORS = [
  {
    name: "Dr. Vikas Suri",
    spec: "Internal Medicine & Diagnostic Review",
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

const FALLBACK_REPORT_MEDICINES = [
  {
    name: "Oral Rehydration Salts (ORS) / Electrolyte Solution",
    usage: "Sip small amounts as needed if fever, weakness, or dehydration is noted",
    note: "General supportive hydration only; verify with your physician.",
  },
  {
    name: "Paracetamol (500 mg)",
    usage: "Only if fever or body ache is present, max every 6–8 hours",
    note: "Do not exceed daily limit; check liver health & consult doctor before taking.",
  },
];

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Image file read nahi ho saki."));
    reader.readAsDataURL(file);
  });
}

export async function analyzeImageWithHF(file, optionalNote = "", mode = "symptom") {
  const token = import.meta.env.VITE_HF_TOKEN;
  const imageUrl = await fileToDataUrl(file);
  const isReportMode = mode === "report";

  const fallbackResult = {
    condition: optionalNote.trim()
      ? `${isReportMode ? "Doctor / Lab Report" : "Uploaded Image"} (${file.name}) — ${optionalNote.trim()}`
      : `${isReportMode ? "Uploaded Doctor / Lab Report" : "Uploaded Medical Image"} (${file.name})`,
    precautions: isReportMode
      ? [
          "Report ki original ya clear copy saath lekar apne doctor se values discuss karo.",
          "Koi bhi naya antibiotic, steroid, ya high-dose medicine khud se shuru mat karo.",
          "Agar report mein abnormal values, chest pain, breathlessness, ya high fever dikhe to turant specialist ko dikhao.",
          "Diet mein paani, fruits, aur light home food rakho jab tak doctor confirm na kare.",
        ]
      : [
          "Affected area ya report ko saaf rakho aur bina doctor ki salah ke koi cream ya medicine mat lagao.",
          "Agar redness, swelling, pain, fever ya bleeding badh rahi ho to turant hospital jao.",
          "Original medical report ya clear photo doctor ko dikhane ke liye saath rakho.",
        ],
    medicines: isReportMode ? FALLBACK_REPORT_MEDICINES : [],
    doctors: FALLBACK_CHANDIGARH_DOCTORS,
    source: "Offline / Fallback Care Guide",
    mode,
  };

  if (!token) {
    return { ...fallbackResult, previewUrl: imageUrl };
  }

  try {
    const systemPrompt = isReportMode
      ? `You are a helpful medical report assistant for Chandigarh, India.
Read the uploaded doctor/lab report image and any patient note.
Return ONLY valid JSON (no markdown fences) in this exact shape:
{
  "condition": "concise summary of key report findings or concern",
  "precautions": ["precaution 1", "precaution 2", "precaution 3", "precaution 4"],
  "medicines": [
    {
      "name": "Common medicine name / class (e.g. Vitamin D3, Iron/Folic Acid, Paracetamol, Antacid)",
      "usage": "typical general guidance (e.g. after meals / as advised)",
      "note": "Educational reference only; confirm exact dose with a registered doctor"
    }
  ],
  "doctors": [
    {
      "name": "Doctor Name",
      "spec": "Relevant Specialist",
      "hospital": "Hospital & Sector in Chandigarh/Mohali/Panchkula",
      "phone": "+91-172-XXXXXXX",
      "rating": "4.8"
    }
  ]
}
Provide 2-3 safe, commonly referenced supportive medicines matching the report context (with clear educational/doctor-confirmation notes) and 2 Chandigarh/Tricity specialists.`
      : `You are a helpful medical triage assistant for Chandigarh, India.
Inspect the uploaded patient image (skin condition, report, prescription, or visible symptom) and any optional note.
Return ONLY valid JSON (no markdown fences) in this exact shape:
{
  "condition": "short visual summary or likely concern",
  "precautions": ["precaution 1", "precaution 2", "precaution 3", "precaution 4"],
  "medicines": [],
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
Keep precautions safe, non-diagnostic, and include 2 Chandigarh/Tricity specialists.`;

    const response = await fetch(HF_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: HF_VISION_MODEL,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: isReportMode
                  ? `Analyze this doctor/lab report image. Patient note: "${optionalNote.trim() || "None"}". Suggest precautions, supportive medicines for educational reference (with doctor confirmation note), and Chandigarh doctors.`
                  : optionalNote.trim()
                  ? `Patient note: "${optionalNote.trim()}"`
                  : "Analyze this uploaded image for general precautions and relevant Chandigarh specialists.",
              },
              {
                type: "image_url",
                image_url: { url: imageUrl },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      return { ...fallbackResult, previewUrl: imageUrl };
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content?.trim() || "";
    const cleaned = rawContent.replace(/^```json\s*|\s*```$/g, "");
    const parsed = JSON.parse(cleaned);

    return {
      condition: parsed.condition || fallbackResult.condition,
      precautions:
        Array.isArray(parsed.precautions) && parsed.precautions.length > 0
          ? parsed.precautions
          : fallbackResult.precautions,
      medicines: isReportMode
        ? Array.isArray(parsed.medicines) && parsed.medicines.length > 0
          ? parsed.medicines
          : FALLBACK_REPORT_MEDICINES
        : Array.isArray(parsed.medicines)
        ? parsed.medicines
        : [],
      doctors:
        Array.isArray(parsed.doctors) && parsed.doctors.length > 0
          ? parsed.doctors
          : fallbackResult.doctors,
      source: "Hugging Face Vision AI",
      previewUrl: imageUrl,
      mode,
    };
  } catch {
    return { ...fallbackResult, previewUrl: imageUrl };
  }
}