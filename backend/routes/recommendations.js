import express from 'express';
import { dbService } from '../services/dbService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// @route   GET api/recommendations
// @desc    Get custom recommendations for the candidate
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const recs = await dbService.getRecommendations(req.user.id);
    res.json(recs);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error fetching recommendations');
  }
});

export default router;
