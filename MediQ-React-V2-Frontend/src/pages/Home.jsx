import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { specialtiesData } from "../data/doctorsData";
import "./Home.css";
const AI_HEALTHCARE_URL =import.meta.env.VITE_AI_HEALTHCARE_URL || 'http://localhost:5173';
const Home = () => {
  const navigate = useNavigate();
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [typing, setTyping] = useState(true);
  const [currentText, setCurrentText] = useState("");

  // Speciality & Doctors state
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState(
    specialtiesData[0]?.id || "",
  );

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({});
  const [showTipModal, setShowTipModal] = useState(false);
  const [tipModalData, setTipModalData] = useState({});

  const taglines = [
    "Choose your speciality and book a 10-minute OPD slot.",
    "Healthcare made simple with MediQ.",
  ];

  const specialtyIcons = {
    cardiology: "❤️",
    orthopedics: "🦴",
    "general-physician": "🩺",
    pediatrics: "👶",
  };

  const activeSpecialty =
    specialtiesData.find((item) => item.id === selectedSpecialtyId) ||
    specialtiesData[0];

  const issues = {
    teeth: {
      title: "Teeth Pain",
      precautions: [
        "Brush twice daily",
        "Avoid too much sugar",
        "Regular dental checkups",
      ],
      treatment:
        "Warm salt water rinse, clove oil. Visit dentist if persistent.",
    },
    stomach: {
      title: "Stomach Pain",
      precautions: ["Eat light meals", "Avoid spicy food", "Stay hydrated"],
      treatment: "ORS solution, bland diet, consult doctor if severe.",
    },
    cold: {
      title: "Common Cold",
      precautions: [
        "Wash hands often",
        "Avoid cold drinks",
        "Wear warm clothes",
      ],
      treatment: "Ginger tea, steam inhalation, rest well.",
    },
    headache: {
      title: "Headache",
      precautions: ["Avoid stress", "Stay hydrated", "Maintain posture"],
      treatment: "Rest, hydration, mild pain relievers if required.",
    },
    fever: {
      title: "Fever",
      precautions: ["Drink fluids", "Take rest", "Monitor temperature"],
      treatment: "Paracetamol, sponge bath, consult doctor if persists.",
    },
    acidity: {
      title: "Acidity",
      precautions: [
        "Avoid spicy and oily food",
        "Eat smaller and frequent meals",
        "Do not lie down immediately after eating",
        "Limit caffeine and alcohol intake",
      ],
      treatment:
        "Drink cold milk, take antacids if necessary, and consult a doctor if the problem persists.",
    },
  };

  const healthTips = [
    {
      id: 1,
      title: "Stay Hydrated Daily",
      description:
        "Drink 8-10 glasses of water every day to maintain optimal body functions and flush out toxins.",
      detailedContent: {
        benefits: [
          "Improves skin health and complexion",
          "Boosts energy levels and reduces fatigue",
          "Aids in digestion and prevents constipation",
          "Helps in weight management",
          "Regulates body temperature",
        ],
        tips: [
          "Carry a water bottle with you throughout the day",
          "Set hourly reminders to drink water",
          "Add lemon or mint for flavor if needed",
          "Drink water before meals to control appetite",
          "Monitor urine color - pale yellow indicates good hydration",
        ],
        recommendation:
          "Aim for 2-3 liters of water daily, adjusting based on activity level and climate.",
      },
      icon: "💧",
    },
    {
      id: 2,
      title: "Regular Exercise Routine",
      description:
        "30 minutes of daily physical activity improves heart health and boosts immunity.",
      detailedContent: {
        benefits: [
          "Strengthens cardiovascular system",
          "Reduces risk of chronic diseases",
          "Improves mental health and mood",
          "Enhances sleep quality",
          "Increases longevity",
        ],
        tips: [
          "Start with 15-20 minutes and gradually increase",
          "Mix cardio, strength training, and flexibility exercises",
          "Find activities you enjoy - dancing, swimming, cycling",
          "Use stairs instead of elevator when possible",
          "Take short walking breaks during work",
        ],
        recommendation:
          "Combine 150 minutes of moderate aerobic activity with strength training twice weekly.",
      },
      icon: "🏃‍♂️",
    },
    {
      id: 3,
      title: "Balanced Nutrition",
      description:
        "Include fruits, vegetables, proteins and whole grains for complete nutrition.",
      detailedContent: {
        benefits: [
          "Provides essential vitamins and minerals",
          "Supports immune function",
          "Maintains healthy weight",
          "Reduces disease risk",
          "Improves energy and focus",
        ],
        tips: [
          "Fill half your plate with vegetables and fruits",
          "Choose whole grains over refined carbohydrates",
          "Include lean protein sources",
          "Limit processed foods and added sugars",
          "Practice mindful eating",
        ],
        recommendation:
          "Follow the 'rainbow plate' approach - include foods of different colors for varied nutrients.",
      },
      icon: "🥗",
    },
    {
      id: 4,
      title: "Quality Sleep Matters",
      description:
        "7-8 hours of uninterrupted sleep helps in recovery and mental clarity.",
      detailedContent: {
        benefits: [
          "Enhances memory and learning",
          "Supports immune function",
          "Regulates hormones and metabolism",
          "Improves mood and emotional regulation",
          "Promotes physical repair and recovery",
        ],
        tips: [
          "Maintain consistent sleep schedule",
          "Create a dark, quiet, and cool sleep environment",
          "Avoid screens 1 hour before bedtime",
          "Limit caffeine intake in the afternoon",
          "Establish relaxing pre-sleep routine",
        ],
        recommendation:
          "Aim for 7-9 hours of quality sleep each night for optimal health benefits.",
      },
      icon: "😴",
    },
    {
      id: 5,
      title: "Stress Management",
      description:
        "Practice meditation and mindfulness to reduce stress and improve mental health.",
      detailedContent: {
        benefits: [
          "Lowers blood pressure and heart rate",
          "Reduces anxiety and depression symptoms",
          "Improves focus and concentration",
          "Enhances emotional resilience",
          "Boosts overall well-being",
        ],
        tips: [
          "Practice deep breathing exercises daily",
          "Try 10-minute meditation sessions",
          "Take regular breaks during work",
          "Engage in hobbies and creative activities",
          "Connect with supportive friends and family",
        ],
        recommendation:
          "Incorporate at least 15 minutes of stress-reducing activities into your daily routine.",
      },
      icon: "🧘‍♀️",
    },
    {
      id: 6,
      title: "Preventive Checkups",
      description:
        "Regular health screenings help in early detection and prevention of diseases.",
      detailedContent: {
        benefits: [
          "Early detection of health issues",
          "Prevention of disease progression",
          "Better treatment outcomes",
          "Reduced healthcare costs long-term",
          "Peace of mind and health awareness",
        ],
        tips: [
          "Schedule annual physical examinations",
          "Keep track of family medical history",
          "Follow age-appropriate screening guidelines",
          "Maintain vaccination schedules",
          "Monitor blood pressure and cholesterol regularly",
        ],
        recommendation:
          "Consult with your healthcare provider to create a personalized preventive care plan.",
      },
      icon: "🩺",
    },
  ];

  useEffect(() => {
    let timeoutId;

    const typeTagline = () => {
      const currentTagline = taglines[taglineIndex];

      if (typing) {
        if (charIndex < currentTagline.length) {
          setCurrentText(currentTagline.slice(0, charIndex + 1));
          setCharIndex((prev) => prev + 1);
          timeoutId = setTimeout(typeTagline, 70);
        } else {
          timeoutId = setTimeout(() => setTyping(false), 1400);
        }
      } else {
        if (charIndex > 0) {
          setCurrentText(currentTagline.slice(0, charIndex - 1));
          setCharIndex((prev) => prev - 1);
          timeoutId = setTimeout(typeTagline, 45);
        } else {
          setTyping(true);
          setTaglineIndex((prev) => (prev + 1) % taglines.length);
          timeoutId = setTimeout(typeTagline, 500);
        }
      }
    };

    timeoutId = setTimeout(typeTagline, 80);
    return () => clearTimeout(timeoutId);
  }, [charIndex, typing, taglineIndex]);

  const handleBookAppointment = (doctor) => {
    navigate("/bookings", {
      state: {
        doctor,
        specialty: activeSpecialty.name,
      },
    });
  };

  const handleHealthCardClick = (issue) => {
    setModalData(issues[issue]);
    setShowModal(true);
  };

  const handleReadMore = (tip) => {
    setTipModalData(tip);
    setShowTipModal(true);
  };

  const closeModal = () => setShowModal(false);
  const closeTipModal = () => setShowTipModal(false);

  const healthIssues = [
    { id: "teeth", name: "Teeth Pain", color: "#064E3B" },
    { id: "stomach", name: "Stomach Pain", color: "#0284C7" },
    { id: "cold", name: "Common Cold", color: "#047857" },
    { id: "headache", name: "Headache", color: "#0369A1" },
    { id: "fever", name: "Fever", color: "#065F46" },
    { id: "acidity", name: "Acidity", color: "#0EA5E9" },
  ];

  return (
    <div className="home-page">
      {/* ================ NAVBAR ================= */}
      <nav className="navbar">
        <div className="nav-links">
          <a
            href={AI_HEALTHCARE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-pill nav-pill-ai"
            title="AI Clinical Hub: LLM Chat, Image Disease Prediction, Doctor Report Analysis, Precautions & Voice Symptom Input"
          >
            ✦ AI Clinical Hub
          </a>
          <Link to="/dashboard">My Tokens</Link>
          <Link to="/aboutus">About Us</Link>
          <Link to="/login" className="nav-pill">
            Login
          </Link>
          <Link to="/signup" className="nav-pill nav-pill-primary">
            Signup
          </Link>
        </div>
      </nav>

      {/* ================ HERO BANNER ================= */}
      <header className="hero-banner">
        <div className="hero-orb hero-orb--green" aria-hidden="true" />
        <div className="hero-orb hero-orb--sky" aria-hidden="true" />
        <div className="hero-inner">
          <span className="hero-eyebrow">Instant Digital OPD Token System</span>
          <h1>Skip the Waiting Queue, Book Your Doctor in Seconds</h1>
          <p className="hero-typing">
            {currentText}
            <span className="typing-cursor">|</span>
          </p>
        </div>
      </header>

      {/* ================ CHOOSE SPECIALITY & DOCTORS ================= */}
      <section className="speciality-section">
        <div className="section-header">
          <span className="section-tag">OPD Consultation</span>
          <h2>Choose Speciality</h2>
          <p>
            Select a department to view available specialists and book your
            10-minute OPD slot
          </p>
        </div>

        {/* Speciality Tabs */}
        <div
          className="speciality-tabs"
          role="tablist"
          aria-label="Medical Specialities"
        >
          {specialtiesData.map((spec) => {
            const isActive = spec.id === activeSpecialty.id;
            return (
              <button
                key={spec.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`speciality-tab ${isActive ? "active" : ""}`}
                onClick={() => setSelectedSpecialtyId(spec.id)}
              >
                <span className="spec-icon">
                  {specialtyIcons[spec.id] || "🏥"}
                </span>
                <span className="spec-name">{spec.name}</span>
                <span className="spec-count">
                  {spec.doctors.length} Doctors
                </span>
              </button>
            );
          })}
        </div>

        {/* Doctors Grid */}
        <div className="doctors-grid">
          {activeSpecialty.doctors.map((doctor) => (
            <article key={doctor.id} className="doctor-card">
              <div className="doctor-card-top">
                <div className="doctor-avatar">
                  {doctor.name.replace("Dr. ", "").charAt(0)}
                </div>
                <div className="doctor-meta">
                  <span className="slot-pill">
                    ⏱ {doctor.slotDurationMinutes} Min OPD Slot
                  </span>
                  <h3>{doctor.name}</h3>
                  <p className="doctor-qual">{doctor.qualification}</p>
                </div>
              </div>

              <div className="doctor-details">
                <div className="detail-row">
                  <span className="detail-label">Department</span>
                  <span className="detail-value">{doctor.specialty}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Experience</span>
                  <span className="detail-value">{doctor.experience}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">OPD Timing</span>
                  <span className="detail-value">{doctor.timing}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Consultation Fee</span>
                  <span className="detail-value fee-highlight">
                    ₹{doctor.fee}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="book-btn"
                onClick={() => handleBookAppointment(doctor)}
              >
                Book Appointment →
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* ================ HEALTH ISSUES ================= */}
      <section className="health-section">
        <div className="section-header light">
          <span className="section-tag light">Quick Care Guide</span>
          <h2>Common Health Issues</h2>
          <p>
            Tap any condition below for immediate home precautions and care
            advice
          </p>
        </div>

        <div className="health-grid">
          {healthIssues.map((issue, idx) => (
            <div
              key={issue.id}
              className="health-card"
              style={{
                backgroundImage: `url(/assets/health_${idx + 1}.png)`,
                backgroundColor: issue.color,
              }}
              data-issue={issue.id}
              data-issue-name={issue.name}
              onClick={() => handleHealthCardClick(issue.id)}
            >
              <div className="health-fallback">
                <div className="fallback-icon">{issue.name.charAt(0)}</div>
                <div className="fallback-text">{issue.name}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================ HEALTH TIPS SECTION ================= */}
      <section className="health-tips-section">
        <div className="section-header">
          <span className="section-tag">Preventive Wellness</span>
          <h2>Health Tips &amp; Articles</h2>
          <p>Expert advice for maintaining good daily health</p>
        </div>

        <div className="tips-grid">
          {healthTips.map((tip) => (
            <div key={tip.id} className="tip-card">
              <div className="tip-icon">{tip.icon}</div>
              <h3>{tip.title}</h3>
              <p>{tip.description}</p>
              <button
                type="button"
                className="read-more-btn"
                onClick={() => handleReadMore(tip)}
              >
                Read More →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ================ HEALTH ISSUES MODAL ================= */}
      {showModal && (
        <div id="modal" className="modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="close"
              onClick={closeModal}
              aria-label="Close modal"
            >
              &times;
            </button>
            <h2 id="modal-title">{modalData.title}</h2>
            <h3>Precautions:</h3>
            <ul id="modal-precautions">
              {modalData.precautions?.map((precaution, index) => (
                <li key={index}>{precaution}</li>
              ))}
            </ul>
            <h3>Treatment:</h3>
            <p id="modal-treatment">{modalData.treatment}</p>
          </div>
        </div>
      )}

      {/* ================ HEALTH TIPS MODAL ================= */}
      {showTipModal && (
        <div id="tip-modal" className="modal" onClick={closeTipModal}>
          <div
            className="modal-content tip-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="close"
              onClick={closeTipModal}
              aria-label="Close modal"
            >
              &times;
            </button>

            <div className="tip-modal-header">
              <div className="tip-modal-icon">{tipModalData.icon}</div>
              <h2 id="tip-modal-title">{tipModalData.title}</h2>
            </div>

            <div className="tip-modal-description">
              <p>{tipModalData.description}</p>
            </div>

            <div className="tip-modal-section">
              <h3>Key Benefits</h3>
              <ul className="tip-modal-list">
                {tipModalData.detailedContent?.benefits.map(
                  (benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ),
                )}
              </ul>
            </div>

            <div className="tip-modal-section">
              <h3>Practical Tips</h3>
              <ul className="tip-modal-list">
                {tipModalData.detailedContent?.tips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="tip-modal-recommendation">
              <h3>Expert Recommendation</h3>
              <p>{tipModalData.detailedContent?.recommendation}</p>
            </div>
          </div>
        </div>
      )}

      {/* ================ FOOTER ================= */}
      <footer className="footer">
        <p>© 2026 MediQ | Stay Healthy, Stay Safe</p>
      </footer>
    </div>
  );
};

export default Home;
