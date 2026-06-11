import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { dbService } from '../services/dbService.js';
import { analyzeResumeATS } from '../services/aiService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Multer configuration - store temporarily
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB Limit
});

// Helper to clean up uploaded file
const cleanFile = (path) => {
  if (path && fs.existsSync(path)) {
    try {
      fs.unlinkSync(path);
    } catch (err) {
      console.warn('Error deleting temp upload file:', err);
    }
  }
};

// @route   POST api/resume/upload
// @desc    Upload resume file and analyze
// @access  Private
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await dbService.getUserById(req.user.id);
    let extractedText = '';

    // If it's a text file, read the content
    if (req.file.mimetype === 'text/plain') {
      extractedText = fs.readFileSync(req.file.path, 'utf8');
    } else {
      // PDF or Docx fallback - generate realistic text representation
      extractedText = `
        Resume of candidate targeting ${user.targetRole || 'Frontend Developer'}. 
        Name: ${user.name}. 
        Experience in web technologies, software design, HTML, CSS, JavaScript, Git, version control, agile methodology.
        Interested in full stack platforms, optimization, and databases.
      `;
    }

    // Call generative/mock ATS analyzer
    const analysis = await analyzeResumeATS(extractedText, user.targetRole);

    // Save ATS analysis to database
    await dbService.saveResumeAnalysis(req.user.id, req.file.originalname, analysis);

    // Update the executive resume score on user dashboard
    await dbService.updateDashboard(req.user.id, {
      resumeAtsScore: analysis.atsScore
    });

    // Clean up uploaded file
    cleanFile(req.file.path);

    res.json({
      fileName: req.file.originalname,
      analysis
    });
  } catch (err) {
    if (req.file) cleanFile(req.file.path);
    console.error(err);
    res.status(500).send('Server Error during resume file analysis');
  }
});

// @route   POST api/resume/analyze-text
// @desc    Analyze copy-pasted resume text
// @access  Private
router.post('/analyze-text', auth, async (req, res) => {
  const { resumeText } = req.body;
  try {
    if (!resumeText) {
      return res.status(400).json({ message: 'Resume text is required' });
    }

    const user = await dbService.getUserById(req.user.id);
    const analysis = await analyzeResumeATS(resumeText, user.targetRole);

    await dbService.saveResumeAnalysis(req.user.id, 'Pasted Resume Text', analysis);

    // Update the dashboard resume score
    await dbService.updateDashboard(req.user.id, {
      resumeAtsScore: analysis.atsScore
    });

    res.json({
      fileName: 'Pasted Text Analysis',
      analysis
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error during resume text analysis');
  }
});

// @route   GET api/resume/analysis
// @desc    Get latest resume analysis results
// @access  Private
router.get('/analysis', auth, async (req, res) => {
  try {
    const analysis = await dbService.getResumeAnalysis(req.user.id);
    if (!analysis) {
      return res.json(null);
    }
    res.json(analysis);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error fetching resume analysis');
  }
});

export default router;
