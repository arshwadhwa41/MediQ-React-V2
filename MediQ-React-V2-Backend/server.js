require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Token = require('./models/Token');

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Create new OPD token
app.post('/api/tokens', async (req, res) => {
  try {
    const count = await Token.countDocuments();
    const tokenNumber = `OPD-${101 + count}`;

    const newToken = new Token({
      ...req.body,
      tokenNumber,
      status: 'pending'
    });

    const saved = await newToken.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create token', error: err.message });
  }
});

// Get tokens (all for admin, or filtered by userEmail)
app.get('/api/tokens', async (req, res) => {
  try {
    const { email } = req.query;
    const filter = email ? { userEmail: email.toLowerCase() } : {};
    const tokens = await Token.find(filter).sort({ createdAt: -1 });
    res.json(tokens);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tokens', error: err.message });
  }
});

// Update token status (approve / cancel)
app.patch('/api/tokens/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const updated = await Token.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Token not found' });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update status', error: err.message });
  }
});

// Serve built Vite frontend from MediQ-React-V2-Frontend/dist
const frontendDistPath = path.resolve(__dirname, '../MediQ-React-V2-Frontend/dist');
app.use(express.static(frontendDistPath));

// SPA fallback for React Router routes (after all /api routes)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'API route not found' });
  }
  return res.sendFile(path.join(frontendDistPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));