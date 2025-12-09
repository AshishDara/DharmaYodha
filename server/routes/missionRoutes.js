// server/routes/missionRoutes.js
const express = require('express');
const router = express.Router();
const missionController = require('../controllers/missionController');
const multer = require('multer');

// Configure Multer for temporary file storage (for uploads)
const upload = multer({ dest: 'uploads/' });

// Route to start a new mission (Upload file + Data)
router.post('/start', upload.single('document'), missionController.startMission);

// Route to get all missions for the dashboard
router.get('/all', missionController.getAllMissions);

module.exports = router;