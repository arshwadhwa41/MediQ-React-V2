import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import { healthCategories } from "./data/healthData";
import {
  createVoiceRecognizer,
  analyzeVoiceSymptomsWithHF,
} from "./utils/aiVoiceHealth";
import { analyzeImageWithHF, fileToDataUrl } from "./utils/aiImageHealth";
import { askMistralHealthcareBot } from "./utils/aiMistralChat";

const TAGLINES = [
  "Click-Guided Health Triage",
  "Voice & Report AI Assistance",
  "Chandigarh Specialist Finder",
];

const AGE_OPTIONS = [
  "Child (0–12 yrs)",
  "Teen (13–17 yrs)",
  "Young Adult (18–35 yrs)",
  "Middle Age (36–59 yrs)",
  "Senior (60+ yrs)",
];

const SEX_OPTIONS = ["Male", "Female", "Other"];

const DURATION_OPTIONS = [
  "Today (< 24 hrs)",
  "2–3 Days",
  "4–7 Days",
  "More than 1 Week",
];

const SEVERITY_OPTIONS = ["Mild", "Moderate", "Severe"];

const QUICK_CHAT_PROMPTS = [
  "Fever aur body ache ke liye kya precautions lein?",
  "Chandigarh mein best cardiology & physician hospitals kaunse hain?",
  "Acidity aur bloating kam karne ke simple tips batao",
];

const CLINICAL_FEATURES = [
  "Zero-Typing Click Disease & Symptom Flow",
  "Age, Sex, Duration & Severity Breakdown",
  "Voice Symptom Input via Hugging Face AI",
  "Doctor Report Upload with Precautions & Medicines",
  "Verified Specialists Across Chandigarh Tricity",
  "Mistral Healthcare Chat Assistant",
];

export default function App() {
  // Animated tagline state
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [typedText, setTypedText] = useState("");

  // Guided disease checkup states
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedDisease, setSelectedDisease] = useState(null);
  const [patientAge, setPatientAge] = useState("");
  const [patientSex, setPatientSex] = useState("");
  const [symptomDuration, setSymptomDuration] = useState("");
  const [symptomSeverity, setSymptomSeverity] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);

  // 'none' | 'disease' | 'profile' | 'details' | 'symptoms' | 'precautions' | 'doctors' | 'voice' | 'voiceResult' | 'image' | 'imageResult'
  const [modalStep, setModalStep] = useState("none");

  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [voiceResult, setVoiceResult] = useState(null);
  const recognizerRef = useRef(null);

  // Image & Doctor Report upload states
  const [imageMode, setImageMode] = useState("report");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageNote, setImageNote] = useState("");
  const [imageError, setImageError] = useState("");
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [imageResult, setImageResult] = useState(null);
  const fileInputRef = useRef(null);

  // Mistral Healthcare Chatbot states
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Namaste! Main MediQ Mistral Healthcare Assistant hoon. Symptoms, daily precautions, ya Chandigarh ke specialists ke baare mein poochiye.",
    },
  ]);

  useEffect(() => {
    const current = TAGLINES[taglineIndex];
    let charIdx = 0;
    setTypedText("");

    const timer = setInterval(() => {
      charIdx += 1;
      setTypedText(current.slice(0, charIdx));
      if (charIdx >= current.length) {
        clearInterval(timer);
        setTimeout(() => {
          setTaglineIndex((prev) => (prev + 1) % TAGLINES.length);
        }, 1600);
      }
    }, 55);

    return () => clearInterval(timer);
  }, [taglineIndex]);

  const openCategory = (cat) => {
    setSelectedCategory(cat);
    setSelectedDisease(null);
    setPatientAge("");
    setPatientSex("");
    setSymptomDuration("");
    setSymptomSeverity("");
    setSelectedSymptoms([]);
    setModalStep("disease");
  };

  const selectDisease = (disease) => {
    setSelectedDisease(disease);
    setSelectedSymptoms([]);
    setModalStep("profile");
  };

  const toggleSymptom = (sym) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const openVoiceModal = () => {
    setVoiceText("");
    setVoiceError("");
    setVoiceResult(null);
    setModalStep("voice");
  };

  const openImageModal = (defaultMode = "report") => {
    setImageMode(defaultMode);
    setImageFile(null);
    setImagePreview("");
    setImageNote("");
    setImageError("");
    setImageResult(null);
    setModalStep("image");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }
    setImageError("");
    setImageFile(file);
    const preview = await fileToDataUrl(file);
    setImagePreview(preview);
  };

  const handleImageSubmit = async () => {
    if (!imageFile) return;
    setIsAnalyzingImage(true);
    setImageError("");
    const result = await analyzeImageWithHF(imageFile, imageNote, imageMode);
    setImageResult(result);
    setIsAnalyzingImage(false);
    setModalStep("imageResult");
  };

  const startListening = () => {
    setVoiceError("");
    const rec = createVoiceRecognizer({
      onResult: (text) => setVoiceText(text),
      onError: (err) => {
        setVoiceError(err);
        setIsListening(false);
      },
      onEnd: () => setIsListening(false),
    });

    if (!rec) return;
    recognizerRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const stopListening = () => {
    recognizerRef.current?.stop();
    setIsListening(false);
  };

  const handleVoiceSubmit = async () => {
    if (!voiceText.trim()) return;
    stopListening();
    setIsAnalyzing(true);
    const analysis = await analyzeVoiceSymptomsWithHF(voiceText.trim());
    setVoiceResult(analysis);
    setIsAnalyzing(false);
    setModalStep("voiceResult");
  };

  const sendChatMessage = async (customText) => {
    const textToSend = (customText ?? chatInput).trim();
    if (!textToSend || isChatLoading) return;

    const updatedMessages = [...chatMessages, { role: "user", text: textToSend }];
    setChatMessages(updatedMessages);
    if (!customText) setChatInput("");
    setIsChatLoading(true);

    const reply = await askMistralHealthcareBot(updatedMessages);
    setChatMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    setIsChatLoading(false);
  };

  const resetAll = () => {
    stopListening();
    setSelectedCategory(null);
    setSelectedDisease(null);
    setPatientAge("");
    setPatientSex("");
    setSymptomDuration("");
    setSymptomSeverity("");
    setSelectedSymptoms([]);
    setVoiceResult(null);
    setImageResult(null);
    setModalStep("none");
  };

  const getTailoredPrecautions = () => {
    const base = selectedDisease?.precautions || [];
    const extraNotes = [];

    if (patientAge.startsWith("Child") || patientAge.startsWith("Senior")) {
      extraNotes.push(
        `${patientAge} profile: Monitor vitals closely and avoid unsupervised over-the-counter dosages.`
      );
    }
    if (symptomSeverity === "Severe" || symptomDuration === "More than 1 Week") {
      extraNotes.push(
        `${symptomSeverity || "Ongoing"} (${symptomDuration || "extended"}) symptoms: Prioritize timely in-person evaluation in Chandigarh.`
      );
    }

    return [...extraNotes, ...base];
  };

  return (
    <div className="outer-container">
      {/* ================= HERO SECTION ================= */}
<header className="hero">
        <div className="hero-orb hero-orb--green" />
        <div className="hero-orb hero-orb--sky" />

        <div className="hero-inner">
          <nav className="outer-topbar">
            <a href="#health-cards" className="outer-brand">
              <span className="outer-brand-plus">+</span>
              <span>MediQ</span>
              <span className="outer-brand-badge">AI HEALTH ASSIST</span>
            </a>

            <div className="outer-tagline-pill">
              <span className="pulse-dot" />
              <span>{typedText}</span>
              <span className="caret">|</span>
            </div>

            <div className="outer-nav-actions">
              <a href="#health-cards" className="outer-link">
                Conditions
              </a>
              <a href="#mistral-chat" className="outer-link">
                Chat
              </a>
              <button
                type="button"
                className="outer-link outer-link--cta"
                onClick={() => openImageModal("report")}
              >
                Report Check
              </button>
            </div>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <span className="hero-kicker">MediQ Clinical Triage • Chandigarh</span>
              <h1>Smart Guided Care With Minimal Typing.</h1>
              <p>
                Tap a disease category for step-by-step age, sex, duration & symptom popups, speak your symptoms via voice, or upload a doctor report for precautions, medicines & top Chandigarh specialists.
              </p>

              <div className="hero-buttons">
                <button type="button" className="btn-login" onClick={openVoiceModal}>
                  Describe by Voice
                </button>
                <button
                  type="button"
                  className="btn-signup"
                  onClick={() => openImageModal("report")}
                >
                  Upload Doctor Report / Image
                </button>
              </div>
            </div>

            <div className="hero-image">
              <div className="image-flip">
                <div className="flip-inner">
                  <div className="flip-front">
                    <img
                      src="/doctor_interaction.png"
                      alt="Doctor and patient consultation preview"
                      className="flip-img"
                    />
                  </div>
                  <div className="flip-back">
                    <img
                      src="/MediQ_Logo.png"
                      alt="MediQ Brand Logo"
                      className="flip-back-logo"
                    />
                    <span className="outer-brand-badge">CHANDIGARH TRICITY CARE</span>
                    <h3 style={{ color: "var(--dg-primary)", fontSize: "1.15rem", fontWeight: 800 }}>
                      PGIMER • Fortis • Max • GMCH
                    </h3>
                    <p style={{ color: "var(--ink-muted)", fontSize: "0.88rem", lineHeight: 1.5 }}>
                      Hover or click any health category below to get tailored precautions, report medicine guidance, and verified specialists.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ================= HEALTH CARDS + MISTRAL CHATBOT ================= */}
      <main className="mediq-main">
        <section id="health-cards">
          <div className="section-header-block">
            <span className="mediq-eyebrow">Guided Condition Flow</span>
            <h2 className="mediq-section-title">Select a Health Category</h2>
            <p className="mediq-section-sub">
              Click any card to move through popups for condition, age, sex, duration, severity, symptoms, precautions, and Chandigarh doctors.
            </p>
          </div>

          <div className="disease-cards-grid">
            {healthCategories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => openCategory(cat)}
                className="mediq-disease-card"
              >
                <div>
                  <div className="mediq-card-icon">{cat.icon}</div>
                  <h3 className="mediq-card-title">{cat.name}</h3>
                  <p className="mediq-card-desc">{cat.desc}</p>
                </div>
                <div className="mediq-card-cta">Start Guided Checkup →</div>
              </div>
            ))}
          </div>
        </section>

        {/* Mistral Healthcare Chatbot Below Health Cards */}
        <section id="mistral-chat" className="mistral-panel">
          <div className="mistral-header">
            <div>
              <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--dg-primary)" }}>
                💬 MediQ Mistral Healthcare Assistant
              </h2>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-muted)", marginTop: "3px" }}>
                Ask health questions, get self-care precautions, or find specialists in Chandigarh.
              </p>
            </div>
            <span className="mistral-badge">Healthcare Mode</span>
          </div>

          <div className="quick-prompts-row">
            {QUICK_CHAT_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                className="mediq-chip"
                style={{ padding: "8px 13px", fontSize: "0.82rem" }}
                onClick={() => sendChatMessage(q)}
                disabled={isChatLoading}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="chat-feed-box">
            {chatMessages.map((m, i) => (
              <div
                key={i}
                className={m.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}
              >
                {m.text}
              </div>
            ))}
            {isChatLoading && (
              <div className="chat-bubble-ai">Healthcare Assistant typing...</div>
            )}
          </div>

          <form
            className="chat-form-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendChatMessage();
            }}
          >
            <input
              type="text"
              className="mediq-input"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about symptoms, precautions, or Chandigarh hospitals..."
            />
            <button
              type="submit"
              className="btn-signup"
              disabled={!chatInput.trim() || isChatLoading}
            >
              Send Message
            </button>
          </form>
        </section>
      </main>

      {/* ================= POPUP / MODAL FLOW ================= */}
      {modalStep !== "none" && (
        <div className="mediq-modal-backdrop" onClick={resetAll}>
          <div className="mediq-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="mediq-modal-top">
              <span className="mediq-step-tag">
                {modalStep === "disease" && `Step 1 of 5 • ${selectedCategory?.name}`}
                {modalStep === "profile" && `Step 2 of 5 • Age & Sex`}
                {modalStep === "details" && `Step 3 of 5 • Duration & Severity`}
                {modalStep === "symptoms" && `Step 4 of 5 • Symptoms`}
                {modalStep === "precautions" && `Step 5 of 5 • Precautions`}
                {modalStep === "doctors" && `Chandigarh Specialists`}
                {modalStep === "voice" && `Voice Symptom Mode`}
                {modalStep === "voiceResult" && `Voice Care & Doctors (${voiceResult?.source || ""})`}
                {modalStep === "image" &&
                  (imageMode === "report" ? "Doctor Report Upload" : "Symptom Image Upload")}
                {modalStep === "imageResult" &&
                  `Report & Image Care (${imageResult?.source || ""})`}
              </span>
              <button type="button" className="mediq-close-btn" onClick={resetAll}>
                ✕
              </button>
            </div>

            {/* STEP 1: SPECIFIC DISEASE */}
            {modalStep === "disease" && selectedCategory && (
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "6px" }}>
                  Select Specific Condition
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem", marginBottom: "18px" }}>
                  Choose under <strong>{selectedCategory.name}</strong>:
                </p>
                <div style={{ display: "grid", gap: "10px" }}>
                  {selectedCategory.diseases.map((dis) => (
                    <button
                      key={dis.id}
                      type="button"
                      className="mediq-chip"
                      onClick={() => selectDisease(dis)}
                    >
                      <span>{dis.name}</span>
                      <span>→</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: AGE & SEX */}
            {modalStep === "profile" && selectedDisease && (
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "6px" }}>
                  Patient Age & Sex
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem", marginBottom: "18px" }}>
                  Tap age group and sex for <strong>{selectedDisease.name}</strong>:
                </p>

                <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ink-muted)", marginBottom: "8px" }}>
                  AGE GROUP
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: "10px", marginBottom: "18px" }}>
                  {AGE_OPTIONS.map((age) => (
                    <button
                      key={age}
                      type="button"
                      className={`mediq-chip ${patientAge === age ? "active" : ""}`}
                      onClick={() => setPatientAge(age)}
                    >
                      <span>{age}</span>
                      {patientAge === age && <span>✓</span>}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ink-muted)", marginBottom: "8px" }}>
                  SEX
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "22px" }}>
                  {SEX_OPTIONS.map((sex) => (
                    <button
                      key={sex}
                      type="button"
                      className={`mediq-chip ${patientSex === sex ? "active" : ""}`}
                      onClick={() => setPatientSex(sex)}
                    >
                      <span>{sex}</span>
                      {patientSex === sex && <span>✓</span>}
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <button type="button" className="btn-outline-mediq" onClick={() => setModalStep("disease")}>
                    ← Back
                  </button>
                  <button
                    type="button"
                    className="btn-signup"
                    disabled={!patientAge || !patientSex}
                    onClick={() => setModalStep("details")}
                  >
                    Next: Duration & Severity →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: DURATION & SEVERITY */}
            {modalStep === "details" && selectedDisease && (
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "6px" }}>
                  Duration & Severity
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem", marginBottom: "18px" }}>
                  {patientAge} • {patientSex}
                </p>

                <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ink-muted)", marginBottom: "8px" }}>
                  HOW LONG?
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: "10px", marginBottom: "18px" }}>
                  {DURATION_OPTIONS.map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      className={`mediq-chip ${symptomDuration === dur ? "active" : ""}`}
                      onClick={() => setSymptomDuration(dur)}
                    >
                      <span>{dur}</span>
                      {symptomDuration === dur && <span>✓</span>}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--ink-muted)", marginBottom: "8px" }}>
                  SEVERITY
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "22px" }}>
                  {SEVERITY_OPTIONS.map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      className={`mediq-chip ${symptomSeverity === sev ? "active" : ""}`}
                      onClick={() => setSymptomSeverity(sev)}
                    >
                      <span>{sev}</span>
                      {symptomSeverity === sev && <span>✓</span>}
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <button type="button" className="btn-outline-mediq" onClick={() => setModalStep("profile")}>
                    ← Back
                  </button>
                  <button
                    type="button"
                    className="btn-signup"
                    disabled={!symptomDuration || !symptomSeverity}
                    onClick={() => setModalStep("symptoms")}
                  >
                    Next: Select Symptoms →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: SYMPTOMS */}
            {modalStep === "symptoms" && selectedDisease && (
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "6px" }}>
                  Select Matching Symptoms
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.88rem", marginBottom: "16px" }}>
                  {patientAge} • {patientSex} • {symptomDuration} • {symptomSeverity}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "10px", marginBottom: "22px" }}>
                  {selectedDisease.symptoms.map((sym) => {
                    const active = selectedSymptoms.includes(sym);
                    return (
                      <button
                        key={sym}
                        type="button"
                        className={`mediq-chip ${active ? "active" : ""}`}
                        onClick={() => toggleSymptom(sym)}
                      >
                        <span>{sym}</span>
                        {active && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <button type="button" className="btn-outline-mediq" onClick={() => setModalStep("details")}>
                    ← Back
                  </button>
                  <button
                    type="button"
                    className="btn-signup"
                    disabled={selectedSymptoms.length === 0}
                    onClick={() => setModalStep("precautions")}
                  >
                    View Precautions ({selectedSymptoms.length}) →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: PRECAUTIONS */}
            {modalStep === "precautions" && selectedDisease && (
              <div>
                <div className="summary-banner">
                  <div style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--dg-primary)" }}>
                    {selectedDisease.name}
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", fontWeight: 600, marginTop: "4px" }}>
                    {patientAge} • {patientSex} • {symptomDuration} • {symptomSeverity}
                  </div>
                  <div style={{ fontSize: "0.88rem", color: "var(--sky-primary)", fontWeight: 700, marginTop: "4px" }}>
                    Symptoms: {selectedSymptoms.join(" • ")}
                  </div>
                </div>

                <h3 style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "12px" }}>
                  🛡️ Recommended Precautions
                </h3>
                <ul className="care-list">
                  {getTailoredPrecautions().map((item, idx) => (
                    <li key={idx} className="care-item">
                      ✓ {item}
                    </li>
                  ))}
                </ul>

                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
                  <button type="button" className="btn-outline-mediq" onClick={() => setModalStep("symptoms")}>
                    ← Back
                  </button>
                  <button type="button" className="btn-signup" onClick={() => setModalStep("doctors")}>
                    🩺 Suggest Best Doctors (Chandigarh)
                  </button>
                </div>
              </div>
            )}

            {/* STEP 6: CHANDIGARH DOCTORS */}
            {modalStep === "doctors" && selectedDisease && (
              <div>
                <h2 style={{ fontSize: "1.38rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "4px" }}>
                  Best Specialists in Chandigarh
                </h2>
                <p style={{ fontSize: "0.88rem", color: "var(--ink-muted)", marginBottom: "16px" }}>
                  {selectedDisease.name} ({patientAge}, {patientSex}, {symptomSeverity})
                </p>

                <div style={{ display: "grid", gap: "12px", marginBottom: "20px" }}>
                  {selectedDisease.doctors.map((doc, i) => (
                    <div key={i} className="doctor-card">
                      <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--dg-primary)" }}>{doc.name}</div>
                      <div style={{ fontSize: "0.88rem", color: "var(--ink)", fontWeight: 600 }}>{doc.spec}</div>
                      <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)", marginTop: "6px" }}>📍 {doc.hospital}</div>
                      <div style={{ fontSize: "0.9rem", color: "var(--sky-primary)", fontWeight: 700, marginTop: "4px" }}>
                        📞 {doc.phone} • ★ {doc.rating}
                      </div>
                    </div>
                  ))}
                </div>

                <button type="button" className="btn-signup" onClick={resetAll}>
                  ↻ Start New Checkup
                </button>
              </div>
            )}

            {/* VOICE INPUT POPUP */}
            {modalStep === "voice" && (
              <div>
                <h2 style={{ fontSize: "1.38rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "6px" }}>
                  Speak Your Symptoms
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem", marginBottom: "16px" }}>
                  Mic dabao aur apni condition bolo—AI precautions aur Chandigarh doctors suggest karega.
                </p>

                <div style={{ marginBottom: "14px" }}>
                  {!isListening ? (
                    <button type="button" className="btn-signup" onClick={startListening}>
                      🎙️ Start Speaking
                    </button>
                  ) : (
                    <button type="button" className="listening-btn" onClick={stopListening}>
                      ⏹️ Stop Listening...
                    </button>
                  )}
                </div>

                {voiceError && (
                  <div style={{ color: "#B91C1C", fontSize: "0.86rem", fontWeight: 700, marginBottom: "10px" }}>
                    {voiceError}
                  </div>
                )}

                <div className="summary-banner" style={{ minHeight: "86px", marginBottom: "18px", fontSize: "0.92rem" }}>
                  {voiceText || "Aapki boli hui baat yahan text mein aayegi..."}
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn-signup"
                    disabled={!voiceText.trim() || isAnalyzing}
                    onClick={handleVoiceSubmit}
                  >
                    {isAnalyzing ? "Analyzing with AI..." : "Get Precautions & Chandigarh Doctors →"}
                  </button>
                </div>
              </div>
            )}

            {/* VOICE RESULT POPUP */}
            {modalStep === "voiceResult" && voiceResult && (
              <div>
                <div className="summary-banner">
                  <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                    TRANSCRIPT: &quot;{voiceText}&quot;
                  </div>
                  <div style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--dg-primary)", marginTop: "4px" }}>
                    {voiceResult.condition}
                  </div>
                </div>

                <h3 style={{ fontSize: "1.04rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "10px" }}>
                  🛡️ Suggested Precautions
                </h3>
                <ul className="care-list">
                  {voiceResult.precautions.map((p, i) => (
                    <li key={i} className="care-item">
                      ✓ {p}
                    </li>
                  ))}
                </ul>

                <h3 style={{ fontSize: "1.04rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "10px" }}>
                  🩺 Recommended Doctors in Chandigarh
                </h3>
                <div style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
                  {voiceResult.doctors.map((doc, idx) => (
                    <div key={idx} className="doctor-card">
                      <div style={{ fontWeight: 800, color: "var(--dg-primary)" }}>{doc.name}</div>
                      <div style={{ fontSize: "0.88rem", color: "var(--ink)" }}>{doc.spec}</div>
                      <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", marginTop: "4px" }}>📍 {doc.hospital}</div>
                      <div style={{ fontSize: "0.88rem", color: "var(--sky-primary)", fontWeight: 700, marginTop: "4px" }}>
                        📞 {doc.phone}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <button type="button" className="btn-outline-mediq" onClick={() => setModalStep("voice")}>
                    ← Speak Again
                  </button>
                  <button type="button" className="btn-signup" onClick={resetAll}>
                    ↻ Done
                  </button>
                </div>
              </div>
            )}

            {/* DOCTOR REPORT / IMAGE UPLOAD POPUP */}
            {modalStep === "image" && (
              <div>
                <h2 style={{ fontSize: "1.38rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "6px" }}>
                  {imageMode === "report" ? "Upload Doctor / Lab Report" : "Upload Symptom Image"}
                </h2>
                <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem", marginBottom: "14px" }}>
                  {imageMode === "report"
                    ? "Report image daalo—AI precautions, suggested medicines, aur Chandigarh doctors dikhayega."
                    : "Symptom image daalo—AI precautions aur Chandigarh doctors dikhayega."}
                </p>

                <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className={`mediq-chip ${imageMode === "report" ? "active" : ""}`}
                    onClick={() => setImageMode("report")}
                  >
                    📄 Doctor Report (+ Medicines)
                  </button>
                  <button
                    type="button"
                    className={`mediq-chip ${imageMode === "symptom" ? "active" : ""}`}
                    onClick={() => setImageMode("symptom")}
                  >
                    🩺 Symptom / Skin Photo
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />

                <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "14px", flexWrap: "wrap" }}>
                  <button type="button" className="btn-signup" onClick={() => fileInputRef.current?.click()}>
                    📁 Choose File from System
                  </button>
                  {imageFile && <span style={{ fontSize: "0.88rem", fontWeight: 700 }}>{imageFile.name}</span>}
                </div>

                {imageError && (
                  <div style={{ color: "#B91C1C", fontSize: "0.86rem", fontWeight: 700, marginBottom: "10px" }}>
                    {imageError}
                  </div>
                )}

                {imagePreview && (
                  <div className="summary-banner" style={{ textAlign: "center" }}>
                    <img
                      src={imagePreview}
                      alt="Uploaded report preview"
                      style={{ maxHeight: "190px", maxWidth: "100%", borderRadius: "10px", objectFit: "contain" }}
                    />
                  </div>
                )}

                <input
                  type="text"
                  className="mediq-input"
                  style={{ width: "100%", marginBottom: "18px" }}
                  value={imageNote}
                  onChange={(e) => setImageNote(e.target.value)}
                  placeholder="Optional note (e.g., CBC report, high sugar, mild fever)..."
                />

                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn-signup"
                    disabled={!imageFile || isAnalyzingImage}
                    onClick={handleImageSubmit}
                  >
                    {isAnalyzingImage
                      ? "Analyzing with AI..."
                      : imageMode === "report"
                      ? "Analyze Report, Medicines & Doctors →"
                      : "Get Precautions & Chandigarh Doctors →"}
                  </button>
                </div>
              </div>
            )}

            {/* IMAGE / REPORT RESULT POPUP */}
            {modalStep === "imageResult" && imageResult && (
              <div>
                <div className="summary-banner" style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                  {imageResult.previewUrl && (
                    <img
                      src={imageResult.previewUrl}
                      alt="Analyzed file"
                      style={{ width: "62px", height: "62px", objectFit: "cover", borderRadius: "10px", flexShrink: 0 }}
                    />
                  )}
                  <div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", fontWeight: 700 }}>
                      {imageResult.mode === "report" ? "DOCTOR REPORT FINDINGS" : "UPLOADED IMAGE ASSESSMENT"}
                    </div>
                    <div style={{ fontSize: "1.06rem", fontWeight: 800, color: "var(--dg-primary)", marginTop: "2px" }}>
                      {imageResult.condition}
                    </div>
                  </div>
                </div>

                <h3 style={{ fontSize: "1.04rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "10px" }}>
                  🛡️ Suggested Precautions
                </h3>
                <ul className="care-list">
                  {imageResult.precautions.map((p, i) => (
                    <li key={i} className="care-item">
                      ✓ {p}
                    </li>
                  ))}
                </ul>

                {Array.isArray(imageResult.medicines) && imageResult.medicines.length > 0 && (
                  <div style={{ marginBottom: "22px" }}>
                    <h3 style={{ fontSize: "1.04rem", fontWeight: 800, color: "var(--sky-primary)", marginBottom: "6px" }}>
                      💊 Suggested Medicines (Based on Report)
                    </h3>
                    <p style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginBottom: "10px" }}>
                      Educational reference only—confirm exact medicine and dosage with a registered doctor.
                    </p>
                    <div style={{ display: "grid", gap: "10px" }}>
                      {imageResult.medicines.map((med, idx) => (
                        <div key={idx} className="med-card">
                          <div style={{ fontWeight: 800, color: "var(--ink)" }}>{med.name}</div>
                          {med.usage && (
                            <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)", marginTop: "3px" }}>
                              <strong>Guidance:</strong> {med.usage}
                            </div>
                          )}
                          {med.note && (
                            <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "3px" }}>
                              {med.note}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <h3 style={{ fontSize: "1.04rem", fontWeight: 800, color: "var(--dg-primary)", marginBottom: "10px" }}>
                  🩺 Recommended Doctors in Chandigarh
                </h3>
                <div style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
                  {imageResult.doctors.map((doc, idx) => (
                    <div key={idx} className="doctor-card">
                      <div style={{ fontWeight: 800, color: "var(--dg-primary)" }}>{doc.name}</div>
                      <div style={{ fontSize: "0.88rem", color: "var(--ink)" }}>{doc.spec}</div>
                      <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", marginTop: "4px" }}>📍 {doc.hospital}</div>
                      <div style={{ fontSize: "0.88rem", color: "var(--sky-primary)", fontWeight: 700, marginTop: "4px" }}>
                        📞 {doc.phone}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <button type="button" className="btn-outline-mediq" onClick={() => setModalStep("image")}>
                    ← Upload Another
                  </button>
                  <button type="button" className="btn-signup" onClick={resetAll}>
                    ↻ Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= FOOTER & CLINICAL HIGHLIGHTS ================= */}
      <footer className="footer">
        <div className="footer-overlay">
          <div className="footer-head-block">
            <span className="footer-eyebrow">Platform Capabilities</span>
            <h2 className="footer-heading">Designed for Fast, Guided Healthcare</h2>
          </div>

          <div className="services-grid">
            {CLINICAL_FEATURES.map((feat, idx) => (
              <div key={idx} className="service-card">
                <span className="service-check">✓</span>
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="contact-box">
            <span className="contact-tag">Chandigarh Tricity Desk</span>
            <h2>Clinical & Triage Reference</h2>
            <div className="contact-rows">
              <p>
                <strong>Primary Hubs:</strong> PGIMER Sec-12, Fortis Mohali, Max Mohali, GMCH-32
              </p>
              <p>
                <strong>Emergency Care:</strong> Call 108 / 112 or visit nearest emergency ward immediately
              </p>
              <p>
                <strong>Disclaimer:</strong> Informational & triage support only; always consult a licensed doctor.
              </p>
            </div>
          </div>
        </div>

        <div className="footer-copy">
          MediQ AI Healthcare Assistant • Chandigarh Tricity Edition
        </div>
      </footer>
    </div>
  );
}