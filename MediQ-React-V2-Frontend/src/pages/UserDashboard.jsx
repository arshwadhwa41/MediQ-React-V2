import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import { app } from "../services/firebase";
import "./UserDashboard.css";
const AI_HEALTHCARE_URL =
  import.meta.env.VITE_AI_HEALTHCARE_URL || "http://localhost:5173";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const UserDashboard = () => {
  const navigate = useNavigate();
  const auth = getAuth(app);

  const [userEmail, setUserEmail] = useState(
    localStorage.getItem("mediqUserEmail") || "",
  );
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserTokens = useCallback(async (emailToQuery) => {
    try {
      setLoading(true);
      const url = emailToQuery
        ? `${API_BASE_URL}/tokens?email=${encodeURIComponent(emailToQuery)}`
        : `${API_BASE_URL}/tokens`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch tokens");
      setTokens(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading user tokens:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      const resolvedEmail =
        currentUser?.email?.toLowerCase() ||
        localStorage.getItem("mediqUserEmail")?.toLowerCase() ||
        "";
      setUserEmail(resolvedEmail);
      fetchUserTokens(resolvedEmail);
    });

    return () => unsubscribe();
  }, [auth, fetchUserTokens]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      // ignore
      console.error(e);
    }
    localStorage.removeItem("mediqRole");
    localStorage.removeItem("mediqUserEmail");
    navigate("/login");
  };

  const hasCanceledToken = tokens.some((t) => t.status === "cancelled");
  const activeCount = tokens.filter((t) => t.status !== "cancelled").length;
  const canceledCount = tokens.filter((t) => t.status === "cancelled").length;

  return (
    <div className="user-dash-page">
      <header className="user-dash-topbar">
        <div className="user-dash-topbar__inner">
          <div>
            <span className="ud-badge">Patient OPD Portal</span>
            <h1>My OPD Tokens</h1>
            <p>
              {userEmail
                ? `Logged in as ${userEmail}`
                : "Track your live appointment status"}
            </p>
          </div>
          <div className="user-dash-actions">
            <a
              href={AI_HEALTHCARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ud-btn ud-btn--ai"
              title="AI Clinical Hub: LLM Chat, Image Disease Prediction, Doctor Report Analysis, Precautions & Voice Symptom Input"
            >
              ✦ AI Clinical Hub
            </a>
            <button
              type="button"
              className="ud-btn ud-btn--light"
              onClick={() => fetchUserTokens(userEmail)}
            >
              ↻ Refresh Status
            </button>
            <Link to="/home" className="ud-btn ud-btn--primary">
              + Book New OPD
            </Link>
            <button
              type="button"
              className="ud-btn ud-btn--danger"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="user-dash-container">
        {!loading && tokens.length > 0 && (
          <section className="ud-stats-strip" aria-label="Token Summary">
            <div className="ud-stat-pill">
              <span>Total Tokens</span>
              <strong>{tokens.length}</strong>
            </div>
            <div className="ud-stat-pill ud-stat-pill--green">
              <span>Active / Scheduled</span>
              <strong>{activeCount}</strong>
            </div>
            <div className="ud-stat-pill ud-stat-pill--sky">
              <span>Canceled</span>
              <strong>{canceledCount}</strong>
            </div>
          </section>
        )}

        {hasCanceledToken && (
          <div className="canceled-banner" role="alert">
            <strong>OPD request canceled</strong> — One or more of your OPD
            token requests was canceled by the clinic/doctor. Please check
            details below or book another slot.
          </div>
        )}

        {loading ? (
          <div className="ud-empty">Loading your OPD tokens...</div>
        ) : tokens.length === 0 ? (
          <div className="ud-empty">
            <p>No OPD tokens found for your account yet.</p>
            <Link
              to="/home"
              className="ud-btn ud-btn--primary"
              style={{ marginTop: "14px", display: "inline-block" }}
            >
              Choose Speciality &amp; Book Now
            </Link>
          </div>
        ) : (
          <div className="user-tokens-grid">
            {tokens.map((token) => (
              <article
                key={token._id}
                className={`user-token-card ${token.status === "cancelled" ? "is-canceled" : ""}`}
              >
                <div className="ut-top">
                  <span className="ut-token-no">{token.tokenNumber}</span>
                  <span
                    className={`ut-status ut-status--${token.status || "pending"}`}
                  >
                    {token.status === "cancelled"
                      ? "OPD request canceled"
                      : token.status || "pending"}
                  </span>
                </div>

                <h3>{token.doctorName}</h3>
                <p className="ut-spec">
                  {token.specialty} • {token.slotDurationMinutes || 10}-Min Slot
                </p>

                <div className="ut-rows">
                  <div>
                    <span>Patient</span>
                    <strong>{token.patientName}</strong>
                  </div>
                  <div>
                    <span>Date</span>
                    <strong>{token.appointmentDate}</strong>
                  </div>
                  <div>
                    <span>Slot Time</span>
                    <strong>{token.appointmentTime || "As scheduled"}</strong>
                  </div>
                  <div>
                    <span>Phone</span>
                    <strong>{token.phone}</strong>
                  </div>
                </div>

                {token.status === "cancelled" && (
                  <div className="ut-cancel-msg">OPD request canceled</div>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default UserDashboard;
