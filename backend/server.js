import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { connectDB } from './config/db.js';

// Route Imports
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import skillsRoutes from './routes/skills.js';
import learningRoutes from './routes/learning.js';
import interviewRoutes from './routes/interview.js';
import resumeRoutes from './routes/resume.js';
import recommendationsRoutes from './routes/recommendations.js';

// Load Environment Configuration
dotenv.config();

// Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware Setup
app.use(cors());
app.use(express.json());

// Ensure upload directory exists for Multer
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Database Connection
connectDB();

// API Routes Hook
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/recommendations', recommendationsRoutes);

// Health Check / Root Endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'SkillGap AI Backend'
  });
});

// Serve frontend assets in production (optional, if building single bundle)
// Currently, client and server will run side-by-side using concurrently for developer sandbox.

// Startup Listener
app.listen(PORT, () => {
  console.log(`\n=================================================`);
  console.log(`🚀 SkillGap AI Backend running on port ${PORT}`);
  console.log(`👉 Health check: http://localhost:${PORT}/health`);
  console.log(`=================================================\n`);
});
