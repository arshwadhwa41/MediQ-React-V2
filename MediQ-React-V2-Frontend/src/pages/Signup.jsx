import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { app } from '../services/firebase';
import './Signup.css';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const auth = getAuth(app);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const cleanEmail = formData.email.trim().toLowerCase();
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        formData.password
      );

      if (formData.fullName.trim()) {
        await updateProfile(userCredential.user, {
          displayName: formData.fullName.trim()
        });
      }

      localStorage.setItem('mediqRole', 'user');
      localStorage.setItem('mediqUserEmail', cleanEmail);

      navigate('/home');
    } catch (err) {
      console.error('Signup Error:', err);
      setError(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signup-page">
      {/* BACKGROUND SLIDESHOW */}
      <div className="slideshow" aria-hidden="true">
        <img src="/assets/login_1.png" alt="bg1" />
        <img src="/assets/login_2.png" alt="bg2" />
        <img src="/assets/login_3.png" alt="bg3" />
        <img src="/assets/login_4.png" alt="bg4" />
        <img src="/assets/login_5.png" alt="bg5" />
        <img src="/assets/login_6.png" alt="bg6" />
      </div>

      <div className="signup-scrim" aria-hidden="true" />

      {/* SIGNUP CARD */}
      <section className="signup-card">
        <div className="card-header">
          <Link to="/" className="brand-chip">
            <img src="/assets/MediQ_Logo.png" alt="MediQ" className="brand-chip__logo" />
            <span>MediQ Smart OPD</span>
          </Link>
          <h1 className="welcome-title">Create your account</h1>
          <p className="welcome-subtitle">Sign up to start booking OPD appointments.</p>
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <form className="form-section" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="field-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="field-input"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">Email address</label>
            <input
              type="email"
              name="email"
              className="field-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">Password</label>
            <input
              type="password"
              name="password"
              className="field-input"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="field-input"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
            />
          </div>

          <button
            type="submit"
            className="signup-btn"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

          <div className="login-link">
            <span>Already have an account? </span>
            <Link to="/login">Log in</Link>
          </div>
        </form>
      </section>
    </main>
  );
};

export default Signup;