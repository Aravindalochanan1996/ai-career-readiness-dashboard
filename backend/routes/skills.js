import express from 'express';
import { dbService } from '../services/dbService.js';
import { analyzeSkills } from '../services/aiService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// @route   POST api/skills/analyze
// @desc    Perform skill gap analysis on resume text
// @access  Private
router.post('/analyze', auth, async (req, res) => {
  const { resumeText, targetRole } = req.body;

  try {
    if (!resumeText) {
      return res.status(400).json({ message: 'Resume content is required' });
    }

    const user = await dbService.getUserById(req.user.id);
    const role = targetRole || user.targetRole || 'Frontend Developer';
    
    // Save the target role on the user profile if it changed
    if (targetRole && targetRole !== user.targetRole) {
      await dbService.updateUserRole(req.user.id, targetRole);
    }

    // Call generative/mock AI service
    const analysis = await analyzeSkills(resumeText, role);

    // Update user dashboard metrics
    const dashboard = await dbService.getDashboard(req.user.id);
    const history = [...dashboard.history];
    // Push new score to history and keep last 5
    history.push(analysis.readinessScore);
    if (history.length > 5) {
      history.shift();
    }

    await dbService.updateDashboard(req.user.id, {
      readinessScore: analysis.readinessScore,
      skillGapScore: analysis.skillGapScore,
      history
    });

    // Update AI Recommendation center with missing skills
    await dbService.saveRecommendations(req.user.id, {
      nextSkills: analysis.missingSkills.slice(0, 4),
      certifications: analysis.missingSkills.map(s => `${s} Professional Certificate`).slice(0, 2),
      jobRoles: [role, `Junior ${role}`, `Senior ${role}`],
      focusAreas: [`Mastering ${analysis.missingSkills[0] || 'Core Skills'}`, 'Improving mock interview answers']
    });

    res.json({
      role,
      analysis
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error during skill analysis');
  }
});

export default router;
