import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import { app } from '../services/firebase';
import { specialtiesData } from '../data/doctorsData';
import './AdminDashboard.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const auth = getAuth(app);

  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [feedback, setFeedback] = useState('');

  // Flatten all doctors from specialtiesData
  const allDoctors = specialtiesData.flatMap((spec) =>
    spec.doctors.map((doc) => ({
      ...doc,
      specialtyName: spec.name
    }))
  );

  const fetchAllTokens = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/tokens`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load tokens');
      setTokens(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching tokens:', err);
      setFeedback('Could not load tokens from MongoDB. Check if backend server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTokens();
  }, [fetchAllTokens]);

  const handleStatusChange = async (tokenId, nextStatus) => {
    try {
      setUpdatingId(tokenId);
      setFeedback('');

      const res = await fetch(`${API_BASE_URL}/tokens/${tokenId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Status update failed');

      setTokens((prev) =>
        prev.map((item) => (item._id === tokenId ? { ...item, status: updated.status } : item))
      );

      setFeedback(
        nextStatus === 'cancelled'
          ? `Token ${updated.tokenNumber} marked as CANCELED ("OPD request canceled" will show to user).`
          : `Token ${updated.tokenNumber} updated to ${nextStatus.toUpperCase()}.`
      );
    } catch (err) {
      console.error('Status update error:', err);
      setFeedback(`Error: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem('mediqRole');
    localStorage.removeItem('mediqUserEmail');
    navigate('/login');
  };

  const filteredTokens =
    statusFilter === 'all' ? tokens : tokens.filter((t) => t.status === statusFilter);

  const counts = {
    total: tokens.length,
    pending: tokens.filter((t) => t.status === 'pending').length,
    approved: tokens.filter((t) => t.status === 'approved').length,
    cancelled: tokens.filter((t) => t.status === 'cancelled').length
  };

  return (
    <div className="admin-page">
      {/* Top Navbar */}
      <header className="admin-topbar">
        <div className="admin-topbar__inner">
          <div>
            <span className="admin-badge">Doctor &amp; Admin RBAC Portal</span>
            <h1>MediQ OPD Control Dashboard</h1>
            <p>Manage doctors (10-min slots) and review live MongoDB OPD tokens</p>
          </div>

          <div className="admin-actions">
            <button type="button" className="admin-btn admin-btn--refresh" onClick={fetchAllTokens}>
              ↻ Refresh Tokens
            </button>
            <Link to="/home" className="admin-btn admin-btn--ghost">
              Home View
            </Link>
            <button type="button" className="admin-btn admin-btn--logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="admin-container">
        {feedback && (
          <div className="admin-alert" role="status">
            <span className="alert-dot" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Summary Stats */}
        <section className="stats-grid">
          <div className="stat-card stat-total">
            <span className="stat-label">Total Tokens</span>
            <strong>{counts.total}</strong>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label">Pending</span>
            <strong>{counts.pending}</strong>
          </div>
          <div className="stat-card stat-approved">
            <span className="stat-label">Approved</span>
            <strong>{counts.approved}</strong>
          </div>
          <div className="stat-card stat-cancelled">
            <span className="stat-label">Canceled</span>
            <strong>{counts.cancelled}</strong>
          </div>
        </section>

        {/* Doctors Details Section */}
        <section className="admin-section">
          <div className="section-top">
            <div className="section-title-group">
              <span className="section-eyebrow">Clinical Roster</span>
              <h2>Active Doctors &amp; OPD Schedule</h2>
            </div>
            <span className="count-pill">{allDoctors.length} Doctors • 10-Min Slots</span>
          </div>

          <div className="doctors-mini-grid">
            {allDoctors.map((doc) => (
              <div key={doc.id} className="doc-mini-card">
                <div className="doc-mini-header">
                  <strong>{doc.name}</strong>
                  <span className="doc-spec-tag">{doc.specialtyName}</span>
                </div>
                <p className="doc-qual-text">{doc.qualification} • {doc.experience}</p>
                <div className="doc-mini-meta">
                  <span>🕒 {doc.timing}</span>
                  <span>⏱ {doc.slotDurationMinutes} min slot</span>
                  <span className="doc-fee">₹{doc.fee}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MongoDB Tokens Management Section */}
        <section className="admin-section">
          <div className="section-top">
            <div className="section-title-group">
              <span className="section-eyebrow">Live Queue</span>
              <h2>All OPD Tokens (MongoDB)</h2>
            </div>
            <div className="filter-pills">
              {['all', 'pending', 'approved', 'cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-box">Loading tokens from MongoDB...</div>
          ) : filteredTokens.length === 0 ? (
            <div className="empty-box">No OPD tokens found for this filter.</div>
          ) : (
            <div className="table-wrap">
              <table className="tokens-table">
                <thead>
                  <tr>
                    <th>Token No.</th>
                    <th>Patient</th>
                    <th>Phone / Email</th>
                    <th>Doctor &amp; Dept.</th>
                    <th>Date &amp; Slot</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTokens.map((t) => (
                    <tr key={t._id}>
                      <td><span className="token-chip">{t.tokenNumber}</span></td>
                      <td>
                        <div><strong>{t.patientName}</strong></div>
                        <small>{t.gender}, {t.age} yrs</small>
                      </td>
                      <td>
                        <div>{t.phone}</div>
                        <small>{t.userEmail}</small>
                      </td>
                      <td>
                        <div><strong>{t.doctorName}</strong></div>
                        <small>{t.specialty} ({t.slotDurationMinutes || 10}m)</small>
                      </td>
                      <td>
                        <div>{t.appointmentDate}</div>
                        <small>{t.appointmentTime || 'Slot time'}</small>
                      </td>
                      <td>
                        <span className={`status-badge status-${t.status}`}>
                          {t.status === 'cancelled' ? 'OPD request canceled' : t.status}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn-approve"
                            disabled={updatingId === t._id || t.status === 'approved'}
                            onClick={() => handleStatusChange(t._id, 'approved')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn-reject"
                            disabled={updatingId === t._id || t.status === 'cancelled'}
                            onClick={() => handleStatusChange(t._id, 'cancelled')}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;