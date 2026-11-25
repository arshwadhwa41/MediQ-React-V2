import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from './services/firebase';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AboutUs from './pages/AboutUs';
import Outer from './pages/Outer';
import Bookings from './pages/Bookings';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';

const ADMIN_EMAIL = 'mediq24by7@gmail.com';

function App() {
  const auth = getAuth(app);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('mediqRole') === 'admin');
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (currentUser?.email) {
        localStorage.setItem('mediqUserEmail', currentUser.email.toLowerCase());
      }

      const adminCheck =
        currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
        localStorage.getItem('mediqRole') === 'admin';

      setIsAdmin(Boolean(adminCheck));
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#E6F0FA',
          color: '#0a3d62',
          fontWeight: 700,
          fontSize: '1.1rem'
        }}
      >
        Loading MediQ...
      </div>
    );
  }

  const isAuthenticated = Boolean(user) || localStorage.getItem('mediqRole') === 'admin';

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Outer />} />
        <Route path="/outer" element={<Outer />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/aboutus" element={<AboutUs />} />

        <Route
          path="/home"
          element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/bookings"
          element={isAuthenticated ? <Bookings /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/dashboard"
          element={isAuthenticated ? <UserDashboard /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/admin-dashboard"
          element={
            isAuthenticated && isAdmin ? (
              <AdminDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;