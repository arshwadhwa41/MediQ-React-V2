const HF_ENDPOINT = "https://router.huggingface.co/v1/chat/completions";
const MISTRAL_MODEL = "mistralai/Mistral-7B-Instruct-v0.3";

const HEALTHCARE_SYSTEM_PROMPT = `You are MediGemini Health Assistant, a calm, empathetic, and clear healthcare assistant based in Chandigarh, India.
Rules:
1. Act strictly as a healthcare assistant helping users understand general symptoms, self-care precautions, healthy habits, and relevant specialists or hospitals in Chandigarh/Mohali/Panchkula (such as PGIMER Sector 12, Fortis Mohali, Max Mohali, GMCH-32).
2. Keep responses concise, structured, and easy to read.
3. Never provide a definitive medical diagnosis or unsupervised prescription dosing; remind users to consult a qualified doctor for personalized care, and advise urgent medical care for red-flag symptoms (severe chest pain, breathing trouble, high persistent fever, fainting, or severe bleeding).`;

export async function askMistralHealthcareBot(messages) {
  const token = import.meta.env.VITE_HF_TOKEN;

  const fallbackReply =
    "Main abhi offline/demo mode mein hoon. General care ke liye paani/ORS pite rahein, aaram karein, aur bina doctor ki salah ke koi medicine na lein. Agar problem serious ya lambi chal rahi ho to Chandigarh mein PGIMER (Sector 12) ya Fortis Mohali ke specialist se zaroor consult karein.";

  if (!token) {
    return fallbackReply;
  }

  try {
    const formattedMessages = [
      { role: "system", content: HEALTHCARE_SYSTEM_PROMPT },
      ...messages.map((msg) => ({
        role: msg.role === "assistant" ? "assistant" : "user",
        content: msg.text,
      })),
    ];

    const response = await fetch(HF_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MISTRAL_MODEL,
        temperature: 0.4,
        max_tokens: 450,
        messages: formattedMessages,
      }),
    });

    if (!response.ok) {
      return fallbackReply;
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    return reply || fallbackReply;
  } catch {
    return fallbackReply;
  }
}