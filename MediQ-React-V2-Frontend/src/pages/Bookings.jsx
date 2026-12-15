import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import { app } from '../services/firebase';
import './Bookings.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const Bookings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = getAuth(app);

  const [formData, setFormData] = useState({
    name: '',
    guardian: '',
    phone: '',
    sex: '',
    age: '',
    address: '',
    date: '',
    time: '',
    reason: ''
  });

  // Selected Doctor & Speciality from Home.jsx
  const [doctorInfo, setDoctorInfo] = useState({
    id: '',
    name: '',
    specialty: '',
    qualification: '',
    timing: '',
    slotDurationMinutes: 10,
    fee: ''
  });

  const [errors, setErrors] = useState({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Get doctor & specialty from navigation state
  useEffect(() => {
    if (location.state && location.state.doctor) {
      const doc = location.state.doctor;
      setDoctorInfo({
        id: doc.id || 'doc-general',
        name: doc.name,
        specialty: location.state.specialty || doc.specialty || 'General OPD',
        qualification: doc.qualification || '',
        timing: doc.timing || '09:00 AM - 06:00 PM',
        slotDurationMinutes: doc.slotDurationMinutes || 10,
        fee: doc.fee || ''
      });
    } else {
      setDoctorInfo({
        id: '',
        name: 'No doctor selected',
        specialty: 'Please select a doctor from Home',
        qualification: '',
        timing: '',
        slotDurationMinutes: 10,
        fee: ''
      });
    }
  }, [location.state]);

  // Set minimum date to today
  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const minDate = `${yyyy}-${mm}-${dd}`;

    if (!formData.date) {
      setFormData((prev) => ({ ...prev, date: minDate }));
    }
  }, [formData.date]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!doctorInfo.id) {
      newErrors.doctor = 'Please go back to Home and select a doctor first';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Please enter full name';
    }

    if (!formData.guardian.trim()) {
      newErrors.guardian = 'Please enter father/husband name';
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      newErrors.phone = 'Enter valid 10-digit number';
    }

    if (!formData.sex) {
      newErrors.sex = 'Please select gender';
    }

    const ageVal = Number(formData.age);
    if (formData.age === '' || !(ageVal >= 0 && ageVal <= 120)) {
      newErrors.age = 'Enter valid age (0-120)';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Please enter address';
    }

    if (!formData.date) {
      newErrors.date = 'Please pick a date';
    }

    if (!formData.time) {
      newErrors.time = 'Please pick a 10-min OPD slot time';
    } else {
      const [hh, mm] = formData.time.split(':').map(Number);
      const mins = hh * 60 + mm;
      const start = 8 * 60 + 30; // 08:30
      const end = 20 * 60; // 20:00
      if (mins < start || mins > end) {
        newErrors.time = 'OPD slots are available between 08:30 and 20:00';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Upgraded Digital Image Token Receipt Download (Dark Green + Sky Blue Theme)
  const downloadTokenForm = (bookingData) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = 840;
      canvas.height = 680;

      // Outer Card Background
      ctx.fillStyle = '#f0fdf4';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Inner White Receipt Card
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(28, 28, canvas.width - 56, canvas.height - 56);
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

      // Header Banner
      const grad = ctx.createLinearGradient(28, 28, canvas.width - 28, 145);
      grad.addColorStop(0, '#022c22');
      grad.addColorStop(0.55, '#064e3b');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.fillRect(28, 28, canvas.width - 56, 118);

      // Title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('MEDIQ 24×7 SMART OPD TOKEN', canvas.width / 2, 72);

      // Token Badge Pill
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(canvas.width / 2 - 145, 88, 290, 40);
      ctx.fillStyle = '#064e3b';
      ctx.font = 'bold 21px Arial';
      ctx.fillText(`TOKEN NO: ${bookingData.tokenNumber}`, canvas.width / 2, 115);

      // Doctor & Consultation Box
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(56, 168, canvas.width - 112, 105);
      ctx.strokeStyle = '#bae6fd';
      ctx.strokeRect(56, 168, canvas.width - 112, 105);

      ctx.fillStyle = '#064e3b';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('Consultation Details', 74, 196);

      ctx.fillStyle = '#0f172a';
      ctx.font = '16px Arial';
      ctx.fillText(`Doctor: ${bookingData.doctorName} (${bookingData.specialty})`, 74, 226);
      ctx.fillText(
        `Slot Duration: ${bookingData.slotDurationMinutes} Minutes   |   Fee: ₹${bookingData.fee || 'N/A'}`,
        74,
        252
      );

      // Patient Details Section
      ctx.fillStyle = '#064e3b';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Patient & Schedule Details', 56, 308);

      ctx.fillStyle = '#334155';
      ctx.font = '16px Arial';
      let yPos = 340;
      const details = [
        `Patient Name: ${bookingData.patientName}`,
        `Father / Husband Name: ${bookingData.guardian}`,
        `Phone: ${bookingData.phone}   |   Gender: ${bookingData.gender}   |   Age: ${bookingData.age} yrs`,
        `Preferred Date: ${bookingData.appointmentDate}   |   Preferred Time: ${bookingData.time}`,
        `Address: ${bookingData.address}`,
        `Symptoms / Notes: ${bookingData.reason || 'General OPD Consultation'}`,
        `Status: PENDING APPROVAL (Check My Tokens Dashboard for updates)`
      ];

      details.forEach((line) => {
        ctx.fillText(line, 74, yPos);
        yPos += 33;
      });

      // Footer
      ctx.fillStyle = '#047857';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Please arrive 10 minutes before your scheduled slot • MediQ Healthcare', canvas.width / 2, canvas.height - 65);
      ctx.fillStyle = '#0284c7';
      ctx.font = '13px Arial';
      ctx.fillText('© 2026 MediQ | Digital OPD Management System', canvas.width / 2, canvas.height - 43);

      setTimeout(() => {
        const link = document.createElement('a');
        link.download = `MediQ-Token-${bookingData.tokenNumber}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.95);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        resolve();
      }, 300);
    });
  };

  // Save OPD Token to MongoDB Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);

    const currentUser = auth.currentUser;
    const userEmail = currentUser?.email || localStorage.getItem('mediqUserEmail') || 'guest@mediq.com';
    const userId = currentUser?.uid || '';

    const payload = {
      userId,
      userEmail,
      patientName: formData.name.trim(),
      guardian: formData.guardian.trim(),
      age: Number(formData.age),
      gender: formData.sex,
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      specialty: doctorInfo.specialty,
      doctorId: doctorInfo.id,
      doctorName: doctorInfo.name,
      slotDurationMinutes: doctorInfo.slotDurationMinutes,
      appointmentDate: formData.date,
      appointmentTime: formData.time,
      reason: formData.reason.trim() || `Preferred Time: ${formData.time} | Guardian: ${formData.guardian}`
    };

    try {
      const response = await fetch(`${API_BASE_URL}/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const savedToken = await response.json();

      if (!response.ok) {
        throw new Error(savedToken.message || 'Failed to save OPD token');
      }

      // Download image token with official MongoDB tokenNumber
      await downloadTokenForm({
        ...payload,
        ...formData,
        fee: doctorInfo.fee,
        tokenNumber: savedToken.tokenNumber
      });

      setToastMessage(`Token ${savedToken.tokenNumber} generated, saved to database & downloaded!`);
      setShowToast(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      setFormData((prev) => ({
        name: '',
        guardian: '',
        phone: '',
        sex: '',
        age: '',
        address: '',
        date: prev.date,
        time: '',
        reason: ''
      }));
    } catch (error) {
      console.error('Booking error:', error);
      setToastMessage(`Error: ${error.message}. Make sure backend server is running on port 5000.`);
      setShowToast(true);
    } finally {
      setIsSaving(false);
      setTimeout(() => setShowToast(false), 6000);
    }
  };

  const handleReset = () => {
    setFormData((prev) => ({
      name: '',
      guardian: '',
      phone: '',
      sex: '',
      age: '',
      address: '',
      date: prev.date,
      time: '',
      reason: ''
    }));
    setErrors({});
  };

  return (
    <div className="bookings-page">
      {/* ===== Topbar ===== */}
      <header className="topbar">
        <div className="topbar__inner">
          <div className="tagline-section">
            <span className="topbar-badge">10-Minute Smart OPD Slot</span>
            <h1>Complete your details to book your OPD token</h1>
          </div>

          <div className="hospital-section">
            <div className="hospital-info">
              <div className="hospital-name">{doctorInfo.name}</div>
              <div className="city-name">
                {doctorInfo.specialty} {doctorInfo.fee ? `• Fee: ₹${doctorInfo.fee}` : ''}
              </div>
            </div>
            <button
              type="button"
              className="btn btn--ghost change-hospital-btn"
              onClick={() => navigate('/home')}
            >
              Change Doctor
            </button>
          </div>
        </div>
      </header>

      {/* ===== Main Content ===== */}
      <main className="container">
        {errors.doctor && (
          <div className="doctor-warning">
            <span>⚠️ {errors.doctor}</span>
            <button type="button" className="btn btn--primary" onClick={() => navigate('/home')}>
              Select Doctor on Home
            </button>
          </div>
        )}

        <section className="card">
          <form id="bookingForm" className="form" onSubmit={handleSubmit} noValidate>
            <h2 className="section-title">Patient Details</h2>

            <div className="grid">
              <div className="field">
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="input"
                  required
                  placeholder=" "
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="name" className="label">Full Name *</label>
                {errors.name && <small className="error">{errors.name}</small>}
              </div>

              <div className="field">
                <input
                  type="text"
                  id="guardian"
                  name="guardian"
                  className="input"
                  required
                  placeholder=" "
                  value={formData.guardian}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="guardian" className="label">Father / Husband Name *</label>
                {errors.guardian && <small className="error">{errors.guardian}</small>}
              </div>

              <div className="field">
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="input"
                  required
                  placeholder=" "
                  pattern="^[0-9]{10}$"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="phone" className="label">Phone Number (10 digits) *</label>
                {errors.phone && <small className="error">{errors.phone}</small>}
              </div>

              <div className="field">
                <select
                  id="sex"
                  name="sex"
                  className="input select"
                  required
                  value={formData.sex}
                  onChange={handleInputChange}
                  disabled={isSaving}
                >
                  <option value="" disabled>Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <label htmlFor="sex" className="label label--select">Gender *</label>
                {errors.sex && <small className="error">{errors.sex}</small>}
              </div>

              <div className="field">
                <input
                  type="number"
                  id="age"
                  name="age"
                  className="input"
                  required
                  placeholder=" "
                  min="0"
                  max="120"
                  value={formData.age}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="age" className="label">Age *</label>
                {errors.age && <small className="error">{errors.age}</small>}
              </div>

              <div className="field">
                <input
                  type="text"
                  id="reason"
                  name="reason"
                  className="input"
                  placeholder=" "
                  value={formData.reason}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="reason" className="label">Symptoms / Reason (Optional)</label>
              </div>

              <div className="field field--full">
                <textarea
                  id="address"
                  name="address"
                  className="input textarea"
                  required
                  placeholder=" "
                  rows="2"
                  value={formData.address}
                  onChange={handleInputChange}
                  disabled={isSaving}
                ></textarea>
                <label htmlFor="address" className="label">Full Address *</label>
                {errors.address && <small className="error">{errors.address}</small>}
              </div>
            </div>

            <h2 className="section-title" style={{ marginTop: '24px' }}>OPD Schedule (10-Min Slot)</h2>
            <div className="grid">
              <div className="field">
                <input
                  type="date"
                  id="date"
                  name="date"
                  className="input"
                  required
                  placeholder=" "
                  value={formData.date}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="date" className="label">Preferred Date *</label>
                {errors.date && <small className="error">{errors.date}</small>}
              </div>

              <div className="field">
                <input
                  type="time"
                  id="time"
                  name="time"
                  className="input"
                  required
                  placeholder=" "
                  min="08:30"
                  max="20:00"
                  step="600"
                  value={formData.time}
                  onChange={handleInputChange}
                  disabled={isSaving}
                />
                <label htmlFor="time" className="label">Preferred Slot Time (10-min step) *</label>
                {errors.time && <small className="error">{errors.time}</small>}
              </div>
            </div>

            <div className="actions">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={isSaving}
              >
                {isSaving ? 'Generating Token...' : 'Book OPD & Download Token'}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={handleReset}
                disabled={isSaving}
              >
                Reset Form
              </button>
            </div>
          </form>

          {/* ===== Review Panel ===== */}
          <aside className="review">
            <div>
              <span className="review-eyebrow">Live Summary</span>
              <h3>Review &amp; Confirm</h3>
              <ul className="review-list">
                <li><span>Doctor</span><strong>{doctorInfo.name}</strong></li>
                <li><span>Speciality</span><strong>{doctorInfo.specialty}</strong></li>
                <li><span>OPD Timing</span><strong>{doctorInfo.timing || '—'}</strong></li>
                <li><span>Slot Duration</span><strong>{doctorInfo.slotDurationMinutes} Mins</strong></li>
                <li><span>Consultation Fee</span><strong>{doctorInfo.fee ? `₹${doctorInfo.fee}` : '—'}</strong></li>
                <li><span>Patient Name</span><strong>{formData.name || '—'}</strong></li>
                <li><span>Guardian Name</span><strong>{formData.guardian || '—'}</strong></li>
                <li><span>Phone Number</span><strong>{formData.phone || '—'}</strong></li>
                <li><span>Gender / Age</span><strong>{formData.sex ? `${formData.sex}${formData.age ? `, ${formData.age} yrs` : ''}` : '—'}</strong></li>
                <li className="addr"><span>Address</span><strong>{formData.address || '—'}</strong></li>
                <li><span>Appointment Date</span><strong>{formData.date || '—'}</strong></li>
                <li><span>Appointment Time</span><strong>{formData.time || '—'}</strong></li>
              </ul>
            </div>

            <div className="note">
              Your OPD token will be saved to MediQ database and downloaded automatically as an image slip.
            </div>
          </aside>
        </section>
      </main>

      {/* ===== Toast ===== */}
      <div className={`toast ${showToast ? 'show' : ''}`} role="status" aria-live="polite">
        <div className="toast__inner">
          <span className="tick">✓</span>
          <div>
            <strong>OPD Booking Update</strong>
            <div>{toastMessage}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bookings;