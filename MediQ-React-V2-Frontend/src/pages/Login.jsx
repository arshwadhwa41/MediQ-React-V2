import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { app } from '../services/firebase';
import './Login.css';

const ADMIN_EMAIL = 'mediq24by7@gmail.com';
const ADMIN_PASS = '9374200001@Vw';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const auth = getAuth(app);

  const completeLogin = (role, userEmail, targetRoute) => {
    const normalizedEmail = userEmail.trim().toLowerCase();
    localStorage.setItem('mediqRole', role);
    localStorage.setItem('mediqUserEmail', normalizedEmail);
    window.dispatchEvent(new Event('mediq-auth-change'));

    navigate(targetRoute, { replace: true });

    // Hard fallback if router guard lags behind state update
    setTimeout(() => {
      if (window.location.pathname !== targetRoute) {
        window.location.assign(targetRoute);
      }
    }, 80);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;

    if (!cleanEmail || !cleanPassword) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      // 1. Admin / Doctor RBAC check first
      if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
        if (cleanPassword !== ADMIN_PASS) {
          setError('Invalid admin/doctor credentials.');
          setLoading(false);
          return;
        }

        try {
          await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
        } catch (firebaseAdminErr) {
          // Clear any leftover normal user session if admin account isn't in Firebase
          try {
            await signOut(auth);
          } catch (signOutErr) {
            console.error(signOutErr);
          }
          console.warn('Admin local RBAC fallback active:', firebaseAdminErr.code);
        }

        completeLogin('admin', cleanEmail, '/admin-dashboard');
        return;
      }

      // 2. Normal Patient / User Firebase Login
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      const loggedInEmail = (userCredential.user.email || cleanEmail).toLowerCase();

      if (loggedInEmail === ADMIN_EMAIL.toLowerCase()) {
        completeLogin('admin', loggedInEmail, '/admin-dashboard');
        return;
      }

      completeLogin('user', loggedInEmail, '/home');
    } catch (err) {
      console.error('Login Error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Invalid email or password. Please check or create an account.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please try again later.');
      } else {
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      {/* BACKGROUND SLIDESHOW */}
      <div className="slideshow" aria-hidden="true">
        <img src="/assets/login_1.png" alt="bg1" />
        <img src="/assets/login_2.png" alt="bg2" />
        <img src="/assets/login_3.png" alt="bg3" />
        <img src="/assets/login_4.png" alt="bg4" />
        <img src="/assets/login_5.png" alt="bg5" />
        <img src="/assets/login_6.png" alt="bg6" />
      </div>

      <div className="login-scrim" aria-hidden="true" />

      {/* LOGIN CARD */}
      <section className="login-card">
        <div className="card-header">
          <Link to="/" className="brand-chip">
            <img src="/assets/MediQ_Logo.png" alt="MediQ" className="brand-chip__logo" />
            <span>MediQ Smart OPD</span>
          </Link>
          <h1 className="welcome-title">Welcome back</h1>
          <p className="welcome-subtitle">Log in to continue booking OPD appointments.</p>
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-field">
            <label className="field-label">Email address</label>
            <input
              type="email"
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">Password</label>
            <input
              type="password"
              className="field-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="forgot-password">
            <a href="#" className="forgot-link">Forgot password?</a>
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="signup-link">
          <span>New to MediQ? </span>
          <Link to="/signup">Create an account</Link>
        </div>
      </section>
    </main>
  );
};

export default Login;