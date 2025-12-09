// server/app.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const missionRoutes = require('./routes/missionRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Routes
// We mount all mission-related routes under /api/mission
app.use('/api/mission', missionRoutes);

// Health Check
app.get('/', (req, res) => {
    res.send('Red Tape Crusader API is Running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});