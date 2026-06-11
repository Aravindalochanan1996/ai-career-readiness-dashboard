import express from 'express';
import { dbService } from '../services/dbService.js';
import { evaluateInterviewAnswer } from '../services/aiService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

const getDefaultQuestions = (role) => {
  const norm = role.toLowerCase();
  if (norm.includes('frontend') || norm.includes('web')) {
    return [
      { id: 1, type: 'technical', text: 'Explain the difference between React virtual DOM and the real DOM.' },
      { id: 2, type: 'technical', text: 'What is the CSS Box Model, and how does box-sizing: border-box affect it?' },
      { id: 3, type: 'technical', text: 'What are the main advantages of TypeScript over vanilla JavaScript?' },
      { id: 4, type: 'behavioral', text: 'Describe a time you faced a difficult debugging challenge and how you resolved it.' },
      { id: 5, type: 'behavioral', text: 'Why are you pursuing a career in Frontend Development?' }
    ];
  } else if (norm.includes('backend') || norm.includes('node')) {
    return [
      { id: 1, type: 'technical', text: 'Explain how Node.js handles asynchronous operations using the Event Loop.' },
      { id: 2, type: 'technical', text: 'Compare SQL and NoSQL databases. When would you choose MongoDB over PostgreSQL?' },
      { id: 3, type: 'technical', text: 'How do you handle password storage and authentication securely in a web application?' },
      { id: 4, type: 'behavioral', text: 'Describe a time you had a design disagreement with another developer and how you handled it.' },
      { id: 5, type: 'behavioral', text: 'What draws you towards Backend Systems development?' }
    ];
  } else if (norm.includes('data science') || norm.includes('data scientist') || norm.includes('ml')) {
    return [
      { id: 1, type: 'technical', text: 'What is the difference between supervised and unsupervised learning?' },
      { id: 2, type: 'technical', text: 'How do you handle missing values or outliers in a dataset during preprocessing?' },
      { id: 3, type: 'technical', text: 'Explain the bias-variance tradeoff in machine learning models.' },
      { id: 4, type: 'behavioral', text: 'Tell me about a time you had to explain a complex data insights result to a non-technical manager.' },
      { id: 5, type: 'behavioral', text: 'What is your favorite data science library and why?' }
    ];
  } else {
    return [
      { id: 1, type: 'technical', text: 'Explain the core principles of Object-Oriented Programming (OOP).' },
      { id: 2, type: 'technical', text: 'What is Git, and what is your workflow for managing merge conflicts?' },
      { id: 3, type: 'technical', text: 'Explain what REST APIs are and what makes them stateless.' },
      { id: 4, type: 'behavioral', text: 'Describe a time you had to work on a team project under a tight deadline.' },
      { id: 5, type: 'behavioral', text: 'Why do you want to pursue a career in technology?' }
    ];
  }
};

// @route   GET api/interview/questions
// @desc    Get mock interview questions for the user's role
// @access  Private
router.get('/questions', auth, async (req, res) => {
  try {
    const user = await dbService.getUserById(req.user.id);
    const questions = getDefaultQuestions(user.targetRole || 'Frontend Developer');
    res.json(questions);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error fetching interview questions');
  }
});

// @route   POST api/interview/feedback
// @desc    Submit answer to a question and get feedback
// @access  Private
router.post('/feedback', auth, async (req, res) => {
  const { question, answer } = req.body;
  try {
    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required' });
    }

    const user = await dbService.getUserById(req.user.id);
    
    // Evaluate answer using generative/mock AI service
    const evaluation = await evaluateInterviewAnswer(question, answer, user.targetRole);

    // Save this session in user interview logs
    const allHistory = await dbService.saveInterviewResponse(req.user.id, {
      question,
      answer,
      confidenceScore: evaluation.confidenceScore,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      modelAnswer: evaluation.modelAnswer
    });

    // Update the aggregate interview score on user dashboard
    let totalScore = 0;
    allHistory.forEach(h => {
      totalScore += h.confidenceScore;
    });
    const avgScore = Math.round(totalScore / (allHistory.length || 1));

    await dbService.updateDashboard(req.user.id, {
      interviewReadyScore: avgScore
    });

    res.json({
      evaluation,
      historyCount: allHistory.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error submitting interview feedback');
  }
});

// @route   GET api/interview/history
// @desc    Get user interview completion logs
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const history = await dbService.getInterviewHistory(req.user.id);
    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error fetching history');
  }
});

export default router;
