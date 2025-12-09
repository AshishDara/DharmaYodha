// server/controllers/missionController.js
const supabase = require('../config/db');
const kestraService = require('../services/kestraService');
const fs = require('fs');

/**
 * Controller to handle starting a new bureaucracy-fighting mission
 */
exports.startMission = async (req, res) => {
    try {
        const { companyName, goal, urgency } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: "Document is required" });
        }

        // 1. Read file content (In a real app, upload to S3/Supabase Storage. 
        // For Hackathon, we'll send the raw text or base64 to Kestra if small, 
        // or just mock the OCR part if Kestra handles the file path locally).
        // Let's assume we read the file to pass to Kestra.
        const fileBuffer = fs.readFileSync(file.path);
        const fileBase64 = fileBuffer.toString('base64');

        // 2. Save Initial Entry to Supabase
        const { data: mission, error } = await supabase
            .from('missions')
            .insert([{ 
                company_name: companyName, 
                goal: goal, 
                urgency: urgency,
                status: 'ANALYZING',
                created_at: new Date()
            }])
            .select()
            .single();

        if (error) throw error;

        // 3. Trigger Kestra Workflow
        // We pass the mission ID so Kestra can update the DB later
        const executionId = await kestraService.triggerWorkflow({
            missionId: mission.id,
            fileContent: fileBase64, 
            companyName,
            goal,
            urgency
        });

        // Clean up uploaded file
        fs.unlinkSync(file.path);

        res.status(201).json({ 
            message: "Mission Started", 
            missionId: mission.id, 
            kestraExecutionId: executionId 
        });

    } catch (err) {
        console.error("Error starting mission:", err);
        res.status(500).json({ error: "Failed to start mission" });
    }
};

exports.getAllMissions = async (req, res) => {
    const { data, error } = await supabase
        .from('missions')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
};