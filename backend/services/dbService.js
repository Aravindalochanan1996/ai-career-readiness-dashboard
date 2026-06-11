import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { getDbStatus, jsonDb } from '../config/db.js';

// ----------------------------------------------------
// MONGOOSE SCHEMAS & MODELS
// ----------------------------------------------------

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  targetRole: { type: String, default: 'Frontend Developer' },
  createdAt: { type: Date, default: Date.now }
});

const dashboardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  readinessScore: { type: Number, default: 0 },
  skillGapScore: { type: Number, default: 0 },
  interviewReadyScore: { type: Number, default: 0 },
  resumeAtsScore: { type: Number, default: 0 },
  history: { type: [Number], default: [0, 0, 0, 0, 0] },
  lastUpdated: { type: Date, default: Date.now }
});

const roadmapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  weeks: { type: Array, default: [] },
  completedGoals: { type: [String], default: [] }, // Stores unique ids/names of checked goals
  lastUpdated: { type: Date, default: Date.now }
});

const interviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questions: [{
    question: String,
    answer: String,
    confidenceScore: Number,
    feedback: String,
    strengths: [String],
    improvements: [String],
    modelAnswer: String,
    submittedAt: { type: Date, default: Date.now }
  }],
  lastUpdated: { type: Date, default: Date.now }
});

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  fileName: { type: String },
  atsScore: { type: Number, default: 0 },
  keywordMatch: { type: Number, default: 0 },
  detectedKeywords: [String],
  missingKeywords: [String],
  suggestions: [String],
  lastUpdated: { type: Date, default: Date.now }
});

const recommendationsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  nextSkills: [String],
  certifications: [String],
  jobRoles: [String],
  focusAreas: [String],
  lastUpdated: { type: Date, default: Date.now }
});

let User, Dashboard, Roadmap, Interview, Resume, Recommendations;

try {
  User = mongoose.model('User', userSchema);
  Dashboard = mongoose.model('Dashboard', dashboardSchema);
  Roadmap = mongoose.model('Roadmap', roadmapSchema);
  Interview = mongoose.model('Interview', interviewSchema);
  Resume = mongoose.model('Resume', resumeSchema);
  Recommendations = mongoose.model('Recommendations', recommendationsSchema);
} catch (e) {
  User = mongoose.models.User;
  Dashboard = mongoose.models.Dashboard;
  Roadmap = mongoose.models.Roadmap;
  Interview = mongoose.models.Interview;
  Resume = mongoose.models.Resume;
  Recommendations = mongoose.models.Recommendations;
}

// ----------------------------------------------------
// DATABASE SERVICE METHODS (GRACEFUL HYBRID STRATEGY)
// ----------------------------------------------------

export const dbService = {
  
  // ---------------- USER OPERATIONS ----------------
  getUserByEmail: async (email) => {
    if (getDbStatus()) {
      return await User.findOne({ email });
    } else {
      const users = jsonDb.readTable('users');
      return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    }
  },
  
  getUserById: async (id) => {
    if (getDbStatus()) {
      return await User.findById(id).select('-password');
    } else {
      const users = jsonDb.readTable('users');
      const user = users.find(u => u._id === id);
      if (user) {
        const { password, ...userWithoutPass } = user;
        return userWithoutPass;
      }
      return null;
    }
  },
  
  createUser: async (name, email, plainPassword) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);
    
    if (getDbStatus()) {
      const newUser = new User({
        name,
        email,
        password: hashedPassword,
        targetRole: 'Frontend Developer'
      });
      return await newUser.save();
    } else {
      const users = jsonDb.readTable('users');
      const newUser = {
        _id: 'user_' + Math.random().toString(36).substring(2, 11),
        name,
        email,
        password: hashedPassword,
        targetRole: 'Frontend Developer',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      jsonDb.writeTable('users', users);
      return newUser;
    }
  },

  updateUserRole: async (id, targetRole) => {
    if (getDbStatus()) {
      return await User.findByIdAndUpdate(id, { targetRole }, { new: true });
    } else {
      const users = jsonDb.readTable('users');
      const idx = users.findIndex(u => u._id === id);
      if (idx !== -1) {
        users[idx].targetRole = targetRole;
        jsonDb.writeTable('users', users);
        return users[idx];
      }
      return null;
    }
  },

  // ---------------- DASHBOARD OPERATIONS ----------------
  getDashboard: async (userId) => {
    if (getDbStatus()) {
      let dash = await Dashboard.findOne({ userId });
      if (!dash) {
        dash = new Dashboard({ userId });
        await dash.save();
      }
      return dash;
    } else {
      const dashes = jsonDb.readTable('dashboards');
      let dash = dashes.find(d => d.userId === userId);
      if (!dash) {
        dash = {
          _id: 'dash_' + Math.random().toString(36).substring(2, 11),
          userId,
          readinessScore: 0,
          skillGapScore: 0,
          interviewReadyScore: 0,
          resumeAtsScore: 0,
          history: [0, 0, 0, 0, 0],
          lastUpdated: new Date().toISOString()
        };
        dashes.push(dash);
        jsonDb.writeTable('dashboards', dashes);
      }
      return dash;
    }
  },

  updateDashboard: async (userId, updates) => {
    if (getDbStatus()) {
      return await Dashboard.findOneAndUpdate(
        { userId },
        { ...updates, lastUpdated: Date.now() },
        { new: true, upsert: true }
      );
    } else {
      const dashes = jsonDb.readTable('dashboards');
      let idx = dashes.findIndex(d => d.userId === userId);
      if (idx === -1) {
        const newDash = {
          _id: 'dash_' + Math.random().toString(36).substring(2, 11),
          userId,
          readinessScore: updates.readinessScore || 0,
          skillGapScore: updates.skillGapScore || 0,
          interviewReadyScore: updates.interviewReadyScore || 0,
          resumeAtsScore: updates.resumeAtsScore || 0,
          history: updates.history || [0, 0, 0, 0, 0],
          lastUpdated: new Date().toISOString()
        };
        dashes.push(newDash);
        jsonDb.writeTable('dashboards', dashes);
        return newDash;
      } else {
        dashes[idx] = {
          ...dashes[idx],
          ...updates,
          lastUpdated: new Date().toISOString()
        };
        jsonDb.writeTable('dashboards', dashes);
        return dashes[idx];
      }
    }
  },

  // ---------------- ROADMAP OPERATIONS ----------------
  getRoadmap: async (userId) => {
    if (getDbStatus()) {
      let roadmap = await Roadmap.findOne({ userId });
      if (!roadmap) {
        roadmap = new Roadmap({ userId, weeks: [] });
        await roadmap.save();
      }
      return roadmap;
    } else {
      const roadmaps = jsonDb.readTable('roadmaps');
      let roadmap = roadmaps.find(r => r.userId === userId);
      if (!roadmap) {
        roadmap = {
          _id: 'road_' + Math.random().toString(36).substring(2, 11),
          userId,
          weeks: [],
          completedGoals: [],
          lastUpdated: new Date().toISOString()
        };
        roadmaps.push(roadmap);
        jsonDb.writeTable('roadmaps', roadmaps);
      }
      return roadmap;
    }
  },

  saveRoadmap: async (userId, weeks) => {
    if (getDbStatus()) {
      return await Roadmap.findOneAndUpdate(
        { userId },
        { weeks, lastUpdated: Date.now() },
        { new: true, upsert: true }
      );
    } else {
      const roadmaps = jsonDb.readTable('roadmaps');
      let idx = roadmaps.findIndex(r => r.userId === userId);
      if (idx === -1) {
        const newRoad = {
          _id: 'road_' + Math.random().toString(36).substring(2, 11),
          userId,
          weeks,
          completedGoals: [],
          lastUpdated: new Date().toISOString()
        };
        roadmaps.push(newRoad);
        jsonDb.writeTable('roadmaps', roadmaps);
        return newRoad;
      } else {
        roadmaps[idx].weeks = weeks;
        roadmaps[idx].lastUpdated = new Date().toISOString();
        jsonDb.writeTable('roadmaps', roadmaps);
        return roadmaps[idx];
      }
    }
  },

  toggleGoal: async (userId, goalText) => {
    if (getDbStatus()) {
      const roadmap = await Roadmap.findOne({ userId });
      if (!roadmap) return null;
      
      const index = roadmap.completedGoals.indexOf(goalText);
      if (index === -1) {
        roadmap.completedGoals.push(goalText);
      } else {
        roadmap.completedGoals.splice(index, 1);
      }
      roadmap.lastUpdated = Date.now();
      return await roadmap.save();
    } else {
      const roadmaps = jsonDb.readTable('roadmaps');
      let idx = roadmaps.findIndex(r => r.userId === userId);
      if (idx !== -1) {
        const completed = roadmaps[idx].completedGoals || [];
        const index = completed.indexOf(goalText);
        if (index === -1) {
          completed.push(goalText);
        } else {
          completed.splice(index, 1);
        }
        roadmaps[idx].completedGoals = completed;
        roadmaps[idx].lastUpdated = new Date().toISOString();
        jsonDb.writeTable('roadmaps', roadmaps);
        return roadmaps[idx];
      }
      return null;
    }
  },

  // ---------------- INTERVIEW OPERATIONS ----------------
  getInterviewHistory: async (userId) => {
    if (getDbStatus()) {
      let interview = await Interview.findOne({ userId });
      if (!interview) {
        interview = new Interview({ userId, questions: [] });
        await interview.save();
      }
      return interview.questions;
    } else {
      const interviews = jsonDb.readTable('interviews');
      let interview = interviews.find(i => i.userId === userId);
      if (!interview) {
        interview = {
          _id: 'int_' + Math.random().toString(36).substring(2, 11),
          userId,
          questions: [],
          lastUpdated: new Date().toISOString()
        };
        interviews.push(interview);
        jsonDb.writeTable('interviews', interviews);
      }
      return interview.questions;
    }
  },

  saveInterviewResponse: async (userId, responseData) => {
    if (getDbStatus()) {
      let interview = await Interview.findOne({ userId });
      if (!interview) {
        interview = new Interview({ userId, questions: [] });
      }
      interview.questions.push({
        ...responseData,
        submittedAt: Date.now()
      });
      interview.lastUpdated = Date.now();
      await interview.save();
      return interview.questions;
    } else {
      const interviews = jsonDb.readTable('interviews');
      let idx = interviews.findIndex(i => i.userId === userId);
      const newResponse = {
        _id: 'resp_' + Math.random().toString(36).substring(2, 11),
        ...responseData,
        submittedAt: new Date().toISOString()
      };
      
      if (idx === -1) {
        const newInt = {
          _id: 'int_' + Math.random().toString(36).substring(2, 11),
          userId,
          questions: [newResponse],
          lastUpdated: new Date().toISOString()
        };
        interviews.push(newInt);
        jsonDb.writeTable('interviews', interviews);
        return newInt.questions;
      } else {
        interviews[idx].questions.push(newResponse);
        interviews[idx].lastUpdated = new Date().toISOString();
        jsonDb.writeTable('interviews', interviews);
        return interviews[idx].questions;
      }
    }
  },

  // ---------------- RESUME OPERATIONS ----------------
  getResumeAnalysis: async (userId) => {
    if (getDbStatus()) {
      return await Resume.findOne({ userId });
    } else {
      const resumes = jsonDb.readTable('resumes');
      return resumes.find(r => r.userId === userId) || null;
    }
  },

  saveResumeAnalysis: async (userId, fileName, analysis) => {
    if (getDbStatus()) {
      return await Resume.findOneAndUpdate(
        { userId },
        {
          fileName,
          atsScore: analysis.atsScore,
          keywordMatch: analysis.keywordMatch,
          detectedKeywords: analysis.detectedKeywords,
          missingKeywords: analysis.missingKeywords,
          suggestions: analysis.improvementSuggestions,
          lastUpdated: Date.now()
        },
        { new: true, upsert: true }
      );
    } else {
      const resumes = jsonDb.readTable('resumes');
      let idx = resumes.findIndex(r => r.userId === userId);
      const data = {
        userId,
        fileName,
        atsScore: analysis.atsScore,
        keywordMatch: analysis.keywordMatch,
        detectedKeywords: analysis.detectedKeywords,
        missingKeywords: analysis.missingKeywords,
        suggestions: analysis.improvementSuggestions || analysis.suggestions,
        lastUpdated: new Date().toISOString()
      };

      if (idx === -1) {
        data._id = 'res_' + Math.random().toString(36).substring(2, 11);
        resumes.push(data);
      } else {
        resumes[idx] = { ...resumes[idx], ...data };
      }
      jsonDb.writeTable('resumes', resumes);
      return data;
    }
  },

  // ---------------- RECOMMENDATIONS OPERATIONS ----------------
  getRecommendations: async (userId) => {
    if (getDbStatus()) {
      let recs = await Recommendations.findOne({ userId });
      if (!recs) {
        recs = new Recommendations({
          userId,
          nextSkills: ['Data Structures', 'TypeScript', 'Tailwind CSS'],
          certifications: ['AWS Certified Developer', 'Meta Front-End Developer'],
          jobRoles: ['Frontend Engineer', 'Full Stack Developer', 'React Developer'],
          focusAreas: ['Optimizing render times', 'Mock API Integration', 'Unit Testing']
        });
        await recs.save();
      }
      return recs;
    } else {
      const recommendations = jsonDb.readTable('recommendations');
      let recs = recommendations.find(r => r.userId === userId);
      if (!recs) {
        recs = {
          _id: 'rec_' + Math.random().toString(36).substring(2, 11),
          userId,
          nextSkills: ['Data Structures', 'TypeScript', 'Tailwind CSS'],
          certifications: ['AWS Certified Developer', 'Meta Front-End Developer'],
          jobRoles: ['Frontend Engineer', 'Full Stack Developer', 'React Developer'],
          focusAreas: ['Optimizing render times', 'Mock API Integration', 'Unit Testing'],
          lastUpdated: new Date().toISOString()
        };
        recommendations.push(recs);
        jsonDb.writeTable('recommendations', recommendations);
      }
      return recs;
    }
  },

  saveRecommendations: async (userId, data) => {
    if (getDbStatus()) {
      return await Recommendations.findOneAndUpdate(
        { userId },
        { ...data, lastUpdated: Date.now() },
        { new: true, upsert: true }
      );
    } else {
      const recommendations = jsonDb.readTable('recommendations');
      let idx = recommendations.findIndex(r => r.userId === userId);
      const updateData = {
        userId,
        nextSkills: data.nextSkills,
        certifications: data.certifications,
        jobRoles: data.jobRoles,
        focusAreas: data.focusAreas,
        lastUpdated: new Date().toISOString()
      };
      
      if (idx === -1) {
        updateData._id = 'rec_' + Math.random().toString(36).substring(2, 11);
        recommendations.push(updateData);
      } else {
        recommendations[idx] = { ...recommendations[idx], ...updateData };
      }
      jsonDb.writeTable('recommendations', recommendations);
      return updateData;
    }
  }
};
