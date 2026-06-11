import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API if key is present
const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;
if (apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    console.log('\x1b[32m[AI Service] Gemini API key detected. Real generative responses enabled.\x1b[0m');
  } catch (err) {
    console.error('Error initializing Gemini API:', err);
  }
} else {
  console.log('\x1b[33m[AI Service] No Gemini API key detected. Running in Sandbox Mock Mode.\x1b[0m');
}

// ----------------------------------------------------
// AI SERVICE INTERFACES
// ----------------------------------------------------

/**
 * Analyzes a resume against a target job role.
 */
export const analyzeSkills = async (resumeText, targetRole) => {
  const normalizedRole = targetRole.toLowerCase();
  
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        You are an AI career advisor. Analyze this resume text for a target role of "${targetRole}".
        Provide your response in EXACT JSON format with these keys:
        - "readinessScore": (number between 0 and 100)
        - "skillGapScore": (number between 0 and 100)
        - "matchingSkills": (array of strings, skills present in resume that fit the role)
        - "missingSkills": (array of strings, skills missing but required for the role)
        - "proficiencyLevels": (object mapping key skills to percentages, e.g. {"React": 80})
        - "learningProgressTracker": (array of numbers representing progress over past 5 weeks, e.g. [20, 35, 50, 65, 75])
        
        Resume: ${resumeText}
      `;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Clean JSON formatting from Gemini markdown
      const cleaned = text.replace(/```json|```/gi, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Gemini API call failed, falling back to local simulation:', e);
    }
  }

  // Local Simulation Fallback
  return simulateSkillGap(resumeText, targetRole);
};

/**
 * Generates a weekly roadmap for learning target skills.
 */
export const generateRoadmap = async (skillsNeeded, targetRole) => {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        Create a 4-week learning roadmap for a student transitioning into a "${targetRole}" role, 
        specifically focusing on learning these missing skills: ${skillsNeeded.join(', ')}.
        Return a strict JSON array of 4 objects. Each object must have:
        - "week": (number, 1-4)
        - "theme": (string, weekly topic)
        - "milestone": (string, outcome of the week)
        - "goals": (array of strings, actionable checklist goals)
        - "courses": (array of objects with "title", "platform", and "link" placeholder)
      `;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json|```/gi, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Gemini API call failed, using mock roadmap generator:', e);
    }
  }

  return simulateRoadmap(skillsNeeded, targetRole);
};

/**
 * Evaluates an interview answer.
 */
export const evaluateInterviewAnswer = async (question, answer, role) => {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        Evaluate this candidate's answer for the job role "${role}".
        Question: "${question}"
        Candidate Answer: "${answer}"
        
        Provide the response in EXACT JSON format with:
        - "confidenceScore": (number between 0 and 100)
        - "feedback": (string, constructive review)
        - "strengths": (array of strings)
        - "improvements": (array of strings)
        - "modelAnswer": (string, a highly professional example response)
      `;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json|```/gi, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Gemini API call failed, simulating interview evaluation:', e);
    }
  }

  return simulateInterviewEvaluation(question, answer, role);
};

/**
 * Performs ATS Resume keywords match analysis.
 */
export const analyzeResumeATS = async (resumeText, targetRole) => {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        Analyze this resume for ATS Compatibility scoring against target job "${targetRole}".
        Provide JSON output only:
        - "atsScore": (number 0-100)
        - "keywordMatch": (number 0-100)
        - "detectedKeywords": (array of strings)
        - "missingKeywords": (array of strings)
        - "improvementSuggestions": (array of strings containing actionable formatting or content suggestions)
        
        Resume text: ${resumeText}
      `;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json|```/gi, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Gemini ATS call failed, simulating ATS breakdown:', e);
    }
  }

  return simulateATSAnalysis(resumeText, targetRole);
};


// ----------------------------------------------------
// SIMULATION / SANDBOX GENERATORS
// ----------------------------------------------------

const getRoleKeywords = (role) => {
  const norm = role.toLowerCase();
  if (norm.includes('frontend') || norm.includes('web')) {
    return {
      matchable: ['html', 'css', 'javascript', 'react', 'typescript', 'git', 'responsive design'],
      missing: ['tailwind css', 'next.js', 'recharts', 'jest', 'webpack', 'lighthouse', 'state management']
    };
  } else if (norm.includes('backend') || norm.includes('node')) {
    return {
      matchable: ['javascript', 'node.js', 'express', 'git', 'sql', 'rest apis'],
      missing: ['mongodb', 'redis', 'docker', 'jwt authentication', 'jest', 'aws', 'system design']
    };
  } else if (norm.includes('data scientist') || norm.includes('data science') || norm.includes('ml')) {
    return {
      matchable: ['python', 'sql', 'statistics', 'pandas', 'numpy', 'data visualization'],
      missing: ['scikit-learn', 'machine learning', 'tensorflow', 'pyspark', 'docker', 'nlp', 'feature engineering']
    };
  } else {
    // Default / general tech role
    return {
      matchable: ['communication', 'problem solving', 'git', 'programming', 'agile'],
      missing: ['system design', 'unit testing', 'cloud services', 'ci/cd pipelines', 'docker']
    };
  }
};

const simulateSkillGap = (resumeText, role) => {
  const kw = getRoleKeywords(role);
  // Simple check of words in resume text
  const textLower = (resumeText || '').toLowerCase();
  
  const matched = kw.matchable.filter(skill => textLower.includes(skill.toLowerCase()));
  const missing = [...kw.missing];
  
  // Add unmatched matchable skills to missing
  kw.matchable.forEach(skill => {
    if (!matched.includes(skill)) {
      missing.push(skill);
    }
  });

  const matchedCount = matched.length;
  const totalRequired = matched.length + missing.length;
  const readinessScore = Math.round((matchedCount / (totalRequired || 1)) * 100) || 45;
  const skillGapScore = Math.max(0, 100 - readinessScore);

  const proficiencyLevels = {};
  matched.forEach(skill => {
    proficiencyLevels[skill] = Math.floor(Math.random() * 30) + 70; // 70-100%
  });
  missing.slice(0, 4).forEach(skill => {
    proficiencyLevels[skill] = Math.floor(Math.random() * 30) + 20; // 20-50%
  });

  return {
    readinessScore,
    skillGapScore,
    matchingSkills: matched.length > 0 ? matched : ['JavaScript', 'HTML/CSS', 'Git'],
    missingSkills: missing.length > 0 ? missing : ['TypeScript', 'Tailwind CSS', 'Docker'],
    proficiencyLevels: Object.keys(proficiencyLevels).length > 0 ? proficiencyLevels : {
      'JavaScript': 85, 'HTML/CSS': 90, 'Git': 75, 'TypeScript': 30, 'Docker': 15
    },
    learningProgressTracker: [35, 45, 55, 60, 70]
  };
};

const simulateRoadmap = (skills, role) => {
  const actualSkills = skills.length > 0 ? skills : ['React', 'TypeScript', 'Tailwind CSS'];
  return [
    {
      week: 1,
      theme: `Foundations of ${actualSkills[0] || 'Core Tech'}`,
      milestone: 'Understand key architecture and build your first containerized module.',
      goals: [
        `Understand basic principles and execution lifecycle of ${actualSkills[0] || 'Core Tech'}`,
        'Set up local development environment and CLI configurations',
        'Create a working prototype incorporating responsive layouts'
      ],
      courses: [
        { title: `${actualSkills[0]} Absolute Beginners Course`, platform: 'Udemy', link: '#' },
        { title: `Mastering ${actualSkills[0]} Layouts`, platform: 'YouTube', link: '#' }
      ]
    },
    {
      week: 2,
      theme: `Integrating ${actualSkills[1] || 'State Management'}`,
      milestone: 'Implement persistent data storage and state management.',
      goals: [
        `Learn hooks, actions and context binders for ${actualSkills[1] || 'State Management'}`,
        'Connect local storage APIs to persist user settings and configurations',
        'Build multi-step verification checks and error alert triggers'
      ],
      courses: [
        { title: `${actualSkills[1] || 'State'} Deep Dive`, platform: 'Coursera', link: '#' },
        { title: 'Interactive State Management Guide', platform: 'FreeCodeCamp', link: '#' }
      ]
    },
    {
      week: 3,
      theme: `Advanced ${actualSkills[2] || 'Testing & Deployments'}`,
      milestone: 'Complete end-to-end integration and run validation checks.',
      goals: [
        `Configure environment variables and deployment scripts for ${actualSkills[2] || 'Services'}`,
        'Write unit test suites covering edge input thresholds',
        'Execute build bundles and audit performance ratings'
      ],
      courses: [
        { title: `Testing ${actualSkills[2] || 'Apps'} Production Ready`, platform: 'Frontend Masters', link: '#' }
      ]
    },
    {
      week: 4,
      theme: 'Capping & Deploying Project',
      milestone: 'Launch a complete, production-ready portfolio piece and refine resumes.',
      goals: [
        'Connect custom domains and host static assets globally',
        'Incorporate missing keywords in professional portfolios',
        'Complete two automated mock assessment sessions'
      ],
      courses: [
        { title: 'Portfolio Architecture & Career Growth', platform: 'LinkedIn Learning', link: '#' }
      ]
    }
  ];
};

const simulateInterviewEvaluation = (question, answer, role) => {
  const ansLength = (answer || '').trim().length;
  let score = 50;
  let feedback = 'Your response covers some foundational keywords but requires more structure. Use the STAR method (Situation, Task, Action, Result) to organize your examples.';
  let strengths = ['Provides direct answers', 'Attempts to define core principles'];
  let improvements = ['Needs concrete quantitative metrics', 'Provide details on exact tech stacked'];

  if (ansLength > 150) {
    score = 85;
    feedback = 'Excellent answer! You outlined specific methodologies, detailed your exact role in the project lifecycle, and highlighted how it relates to industry workflows.';
    strengths.push('Great structural detail', 'Mentions relevant tools and optimizations');
    improvements = ['Try to keep delivery under two minutes', 'Could specify cloud resource targets'];
  } else if (ansLength > 60) {
    score = 70;
    feedback = 'A decent explanation of the concept. Expanding on a practical challenge you solved using this technology would make your response far more compelling.';
    strengths.push('Solid theoretical knowledge');
    improvements.push('Incorporate standard developer vocabulary');
  }

  return {
    confidenceScore: score,
    feedback,
    strengths,
    improvements,
    modelAnswer: `For a ${role} position, an ideal response would be: "When working on this problem, I approach it in three phases: Analysis, Isolation, and Verification. For instance, in my last project, we noticed a performance latency of 30% in data ingestion. I traced the bottleneck using performance audits, refactored recursive computations into flat pipelines, and set up a query cache, which successfully reduced the latency by 45% and improved overall operational efficiency."`
  };
};

const simulateATSAnalysis = (resumeText, role) => {
  const kw = getRoleKeywords(role);
  const textLower = (resumeText || '').toLowerCase();
  
  const detected = kw.matchable.filter(skill => textLower.includes(skill.toLowerCase()));
  const missing = kw.missing.filter(skill => !textLower.includes(skill.toLowerCase()));
  
  const total = detected.length + missing.length;
  const matchPct = Math.round((detected.length / (total || 1)) * 100) || 55;
  const atsScore = Math.max(30, Math.min(95, matchPct + 10)); // ATS score is usually a bit higher than strict keyword matching

  return {
    atsScore,
    keywordMatch: matchPct,
    detectedKeywords: detected.length > 0 ? detected : ['HTML', 'CSS', 'JavaScript', 'Git'],
    missingKeywords: missing.length > 0 ? missing : ['React', 'Node.js', 'REST APIs', 'SQL'],
    improvementSuggestions: [
      'Replace vague descriptions with action verbs (e.g. use "engineered", "streamlined" instead of "helped with")',
      'Add a dedicated "Technical Skills" section grouped logically by categories',
      'Quantify achievements where possible, such as stating "reduced loading latency by 15%" instead of just "optimized application speed"',
      'Ensure contact information is clearly visible at the top header of the resume layout',
      `Include target role keywords like "${kw.missing.slice(0, 3).join(', ')}" to bypass automated keyword crawlers`
    ]
  };
};
