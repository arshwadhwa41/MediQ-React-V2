const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema(
  {
    tokenNumber: { type: String, required: true },
    userId: { type: String, default: '' },
    userEmail: { type: String, required: true },
    patientName: { type: String, required: true },
    guardian: { type: String, default: '' },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, default: '' },
    specialty: { type: String, required: true },
    doctorId: { type: String, required: true },
    doctorName: { type: String, required: true },
    slotDurationMinutes: { type: Number, default: 10 },
    appointmentDate: { type: String, required: true },
    appointmentTime: { type: String, default: '' },
    reason: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'cancelled'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Token', tokenSchema);