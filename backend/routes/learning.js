import express from 'express';
import { dbService } from '../services/dbService.js';
import { generateRoadmap } from '../services/aiService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// @route   GET api/learning/roadmap
// @desc    Get current roadmap or generate a default one
// @access  Private
router.get('/roadmap', auth, async (req, res) => {
  try {
    const user = await dbService.getUserById(req.user.id);
    let roadmap = await dbService.getRoadmap(req.user.id);

    // If empty roadmap, generate a basic default roadmap
    if (!roadmap.weeks || roadmap.weeks.length === 0) {
      const defaultSkills = ['React', 'TypeScript', 'Tailwind CSS', 'System Design'];
      const weeks = await generateRoadmap(defaultSkills, user.targetRole || 'Frontend Developer');
      roadmap = await dbService.saveRoadmap(req.user.id, weeks);
    }

    res.json(roadmap);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error fetching roadmap');
  }
});

// @route   POST api/learning/roadmap/generate
// @desc    Generate a customized roadmap based on specific missing skills
// @access  Private
router.post('/roadmap/generate', auth, async (req, res) => {
  const { skills, targetRole } = req.body;
  try {
    if (!skills || !Array.isArray(skills)) {
      return res.status(400).json({ message: 'Skills list must be provided as an array' });
    }
    const user = await dbService.getUserById(req.user.id);
    const role = targetRole || user.targetRole || 'Frontend Developer';
    
    const weeks = await generateRoadmap(skills, role);
    const roadmap = await dbService.saveRoadmap(req.user.id, weeks);
    
    res.json(roadmap);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error generating roadmap');
  }
});

// @route   POST api/learning/roadmap/toggle
// @desc    Toggle checklist items on the roadmap
// @access  Private
router.post('/roadmap/toggle', auth, async (req, res) => {
  const { goalText } = req.body;
  try {
    if (!goalText) {
      return res.status(400).json({ message: 'Goal text parameter is required' });
    }

    const updatedRoadmap = await dbService.toggleGoal(req.user.id, goalText);
    
    // Recalculate learning progress line chart score based on goal completion percentage
    let totalGoalsCount = 0;
    updatedRoadmap.weeks.forEach(w => {
      totalGoalsCount += (w.goals || []).length;
    });

    const completedCount = (updatedRoadmap.completedGoals || []).length;
    const progressPct = Math.round((completedCount / (totalGoalsCount || 1)) * 100);

    // Update learning progress metric
    const dash = await dbService.getDashboard(req.user.id);
    const history = [...dash.history];
    // Line chart represents progress over time, let's bump the last history data points
    history[history.length - 1] = Math.max(history[history.length - 1], progressPct);
    
    await dbService.updateDashboard(req.user.id, {
      history
    });

    res.json({
      roadmap: updatedRoadmap,
      progressPercentage: progressPct
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error toggling goal');
  }
});

export default router;
