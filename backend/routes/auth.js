import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbService } from '../services/dbService.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// @route   POST api/auth/register
// @desc    Register a user
// @access  Public
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    let user = await dbService.getUserByEmail(email);
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const newUser = await dbService.createUser(name, email, password);

    const payload = {
      id: newUser._id
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'skillgap_ai_jwt_super_secret_key_12345!',
      { expiresIn: 360000 },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            targetRole: newUser.targetRole
          }
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error during registration');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    const user = await dbService.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const payload = {
      id: user._id
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'skillgap_ai_jwt_super_secret_key_12345!',
      { expiresIn: 360000 },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            targetRole: user.targetRole
          }
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error during login');
  }
});

// @route   GET api/auth/me
// @desc    Get user data
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await dbService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error fetching user profile');
  }
});

// @route   POST api/auth/role
// @desc    Update target job role
// @access  Private
router.post('/role', auth, async (req, res) => {
  const { targetRole } = req.body;
  try {
    if (!targetRole) {
      return res.status(400).json({ message: 'Target role is required' });
    }
    const updated = await dbService.updateUserRole(req.user.id, targetRole);
    res.json({ targetRole: updated.targetRole });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error updating target role');
  }
});

export default router;
