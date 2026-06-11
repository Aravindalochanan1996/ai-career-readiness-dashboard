import express from 'express';
import { dbService } from '../services/dbService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// @route   GET api/dashboard/overview
// @desc    Get dashboard metrics and score history
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    const dash = await dbService.getDashboard(req.user.id);
    const user = await dbService.getUserById(req.user.id);
    
    // Check if we have dynamic skills loaded
    const resumeAnalysis = await dbService.getResumeAnalysis(req.user.id);
    
    // Merge database scores with default mocks if it's a new profile
    const responseData = {
      targetRole: user ? user.targetRole : 'Frontend Developer',
      readinessScore: dash.readinessScore || (resumeAnalysis ? resumeAnalysis.atsScore - 5 : 0),
      skillGapScore: dash.skillGapScore || (resumeAnalysis ? 100 - (resumeAnalysis.atsScore - 5) : 0),
      interviewReadyScore: dash.interviewReadyScore || 0,
      resumeAtsScore: dash.resumeAtsScore || (resumeAnalysis ? resumeAnalysis.atsScore : 0),
      history: dash.history && dash.history.length > 0 ? dash.history : [0, 0, 0, 0, 0]
    };
    
    res.json(responseData);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error fetching dashboard overview');
  }
});

export default router;
