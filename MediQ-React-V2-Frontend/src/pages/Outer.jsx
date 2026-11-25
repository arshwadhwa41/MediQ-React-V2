import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import "./Outer.css";

const Outer = () => {
  const taglines = useMemo(
    () => [
      "Your Health, Our Priority",
      "Book OPD Appointments Easily",
      "Skip the Queue, Stay Healthy",
      "MediQ — Care Made Simple"
    ],
    []
  );

  const [taglineIndex, setTaglineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [typing, setTyping] = useState(true);
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    let timeoutId;

    const typeTagline = () => {
      const currentPhrase = taglines[taglineIndex];

      if (typing) {
        if (charIndex < currentPhrase.length) {
          setDisplayText(currentPhrase.substring(0, charIndex + 1));
          setCharIndex((prev) => prev + 1);
          timeoutId = setTimeout(typeTagline, 75);
        } else {
          setTyping(false);
          timeoutId = setTimeout(typeTagline, 1500);
        }
      } else {
        if (charIndex > 0) {
          setDisplayText(currentPhrase.substring(0, charIndex - 1));
          setCharIndex((prev) => prev - 1);
          timeoutId = setTimeout(typeTagline, 40);
        } else {
          setTyping(true);
          setTaglineIndex((prev) => (prev + 1) % taglines.length);
          timeoutId = setTimeout(typeTagline, 450);
        }
      }
    };

    timeoutId = setTimeout(typeTagline, 90);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [taglineIndex, charIndex, typing, taglines]);

  const services = [
    "Online OPD Appointment Booking",
    "Quick Token Generation",
    "Real-time Hospital Availability",
    "Health & Wellness Tips",
    "Digital Prescription Storage",
    "Lab Test Bookings",
    "Emergency Assistance",
    "Doctor Consultation Reminders",
    "24/7 Hospitals Available"
  ];

  return (
    <div className="outer-container">
      {/* ================= HERO SECTION ================= */}
      <section className="hero">
        <div className="hero-orb hero-orb--green" aria-hidden="true" />
        <div className="hero-orb hero-orb--sky" aria-hidden="true" />

        <div className="hero-inner">
          {/* Top Bar Inside Hero */}
          <header className="outer-topbar">
            <Link to="/" className="outer-brand">
              <img src="/assets/MediQ_Logo.png" alt="MediQ Logo" className="outer-logo" />
              <span className="outer-brand-badge">24×7 Smart OPD</span>
            </Link>

            <div className="outer-tagline-pill" aria-live="polite">
              <span className="pulse-dot" aria-hidden="true" />
              <span>{displayText}</span>
              <span className="caret" aria-hidden="true">|</span>
            </div>

            <nav className="outer-nav-actions">
              <Link to="/aboutus" className="outer-link">About Us</Link>
              <Link to="/login" className="outer-link">Login</Link>
              <Link to="/signup" className="outer-link outer-link--cta">Sign Up</Link>
            </nav>
          </header>

          {/* Main Content */}
          <div className="hero-content">
            {/* Left: Text & Buttons */}
            <div className="hero-text">
              <span className="hero-kicker">Precision OPD Slot Booking</span>
              <h1>Book Your OPD Appointments Online</h1>
              <p>
                Skip the queues, find top care specialists, and reserve your 10-minute OPD slot
                instantly with digital token confirmation.
              </p>

              <div className="hero-buttons">
                <button
                  type="button"
                  className="btn-login"
                  onClick={() => {
                    window.location.href = "/login";
                  }}
                >
                  Login
                </button>
                <button
                  type="button"
                  className="btn-signup"
                  onClick={() => {
                    window.location.href = "/signup";
                  }}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {/* Right: Doctor Image with Flip Effect */}
            <div className="hero-image">
              <div className="image-flip">
                <div className="flip-inner">
                  <div className="flip-front">
                    <img
                      src="/assets/doctor_interaction.png"
                      alt="Doctor with Patient"
                      className="flip-img"
                    />
                  </div>
                  <div className="flip-back">
                    <img
                      src="/assets/MediQ_Logo.png"
                      alt="MediQ Logo"
                      className="flip-img"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="footer">
        <div className="footer-overlay">
          <div className="footer-head-block">
            <span className="footer-eyebrow">Clinical Ecosystem</span>
            <h2 className="footer-heading">Our Services</h2>
          </div>

          {/* Services Grid */}
          <div className="services-grid">
            {services.map((service, idx) => (
              <div key={idx} className="service-card">
                <span className="service-check" aria-hidden="true">✓</span>
                <span>{service}</span>
              </div>
            ))}
          </div>

          {/* Contact Info */}
          <div className="contact-box">
            <span className="contact-tag">Support Desk</span>
            <h2>Get in Touch</h2>
            <div className="contact-rows">
              <p><strong>Email:</strong> arsh.1875.becse24@chitkara.edu.in</p>
              <p><strong>Phone:</strong> +91 72772 00059</p>
              <p><strong>Address:</strong> Chitkara University, Rajpura, India</p>
            </div>
          </div>
        </div>

        <p className="footer-copy">© 2026 MediQ. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default Outer;