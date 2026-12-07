const crypto = require('crypto');
const express = require('express');
const Router = express.Router();
const User = require('../model/User');
const Subject = require('../model/Subject');
const LessonProgress = require('../model/LessonProgress');
const LessonNote = require('../model/LessonNote');
const TodoItem = require('../model/TodoItem');
const Certificate = require('../model/Certificate');
const UserPreferences = require('../model/UserPreferences');
const { authenticate } = require('../middleware/auth');

// Mark a lesson complete: POST /lms/lessons/complete { courseCode, lessonIndex }
Router.post('/lessons/complete', authenticate, async (req, res) => {
  try {
    const courseCode = Number(req.body.courseCode);
    const lessonIndex = Number(req.body.lessonIndex);
    if (!Number.isInteger(courseCode) || !Number.isInteger(lessonIndex) || lessonIndex < 0) {
      return res.status(400).json({ success: false, error: 'Invalid courseCode or lessonIndex' });
    }

    const user = await User.findById(req.user._id).select('courses').lean();
    if (!user || !(user.courses || []).includes(courseCode)) {
      return res.status(403).json({ success: false, error: 'You are not enrolled in this course' });
    }

    const subject = await Subject.findOne({ code: courseCode }).select('classes lessons').lean();
    if (!subject) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    const totalLessons = Math.max((subject.classes || []).length, (subject.lessons || []).length);
    if (lessonIndex >= totalLessons) {
      return res.status(400).json({ success: false, error: 'Lesson does not exist in this course' });
    }

    await LessonProgress.findOneAndUpdate(
      { userId: req.user._id, courseCode, lessonIndex },
      { userId: req.user._id, courseCode, lessonIndex, completedAt: new Date() },
      { upsert: true, new: true }
    );

    const completedCount = await LessonProgress.countDocuments({ userId: req.user._id, courseCode });
    const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return res.json({ success: true, courseCode, completedCount, totalLessons, progress });
  } catch (error) {
    console.error('Complete lesson error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Dashboard overview: GET /lms/dashboard/overview
Router.get('/dashboard/overview', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('name email courses role').lean();
    const enrolledCodes = Array.isArray(user?.courses) ? user.courses : [];

    if (enrolledCodes.length === 0) {
      return res.json({
        success: true,
        overview: { enrolledCount: 0, completedCount: 0, inProgressCount: 0, overallProgress: 0 },
      });
    }

    const [subjects, progressDocs] = await Promise.all([
      Subject.find({ code: { $in: enrolledCodes } }).select('code name classes lessons').lean(),
      LessonProgress.find({ userId: req.user._id, courseCode: { $in: enrolledCodes } }).lean(),
    ]);

    const completedByCourse = new Map();
    for (const doc of progressDocs) {
      completedByCourse.set(doc.courseCode, (completedByCourse.get(doc.courseCode) || 0) + 1);
    }

    let completedCourses = 0;
    let inProgressCourses = 0;
    let progressSum = 0;

    for (const sub of subjects) {
      const total = Math.max((sub.classes || []).length, (sub.lessons || []).length);
      const done = completedByCourse.get(sub.code) || 0;
      const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
      progressSum += pct;
      if (total > 0 && done >= total) completedCourses += 1;
      else if (done > 0) inProgressCourses += 1;
    }

    const overallProgress = subjects.length > 0 ? Math.round(progressSum / subjects.length) : 0;

    return res.json({
      success: true,
      overview: {
        enrolledCount: subjects.length,
        completedCount: completedCourses,
        inProgressCount: inProgressCourses,
        overallProgress,
      },
    });
  } catch (error) {
    console.error('Dashboard overview error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Dashboard enrolled courses: GET /lms/dashboard/courses
Router.get('/dashboard/courses', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('courses').lean();
    const enrolledCodes = Array.isArray(user?.courses) ? user.courses : [];

    if (enrolledCodes.length === 0) {
      return res.json({ success: true, courses: [] });
    }

    const [subjects, progressDocs] = await Promise.all([
      Subject.find({ code: { $in: enrolledCodes } }).select('code name description level classes lessons').lean(),
      LessonProgress.find({ userId: req.user._id, courseCode: { $in: enrolledCodes } }).lean(),
    ]);

    const completedMap = new Map();
    for (const doc of progressDocs) {
      if (!completedMap.has(doc.courseCode)) completedMap.set(doc.courseCode, []);
      completedMap.get(doc.courseCode).push(doc.lessonIndex);
    }

    const courses = subjects.map((sub) => {
      const totalLessons = Math.max((sub.classes || []).length, (sub.lessons || []).length);
      const completedLessons = completedMap.get(sub.code) || [];
      const progress = totalLessons > 0 ? Math.min(100, Math.round((completedLessons.length / totalLessons) * 100)) : 0;
      return {
        code: sub.code,
        name: sub.name,
        description: sub.description,
        level: sub.level,
        totalLessons,
        completedCount: completedLessons.length,
        progress,
      };
    });

    return res.json({ success: true, courses });
  } catch (error) {
    console.error('Dashboard courses error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Course-filtered community posts for logged-in user: GET /lms/dashboard/community?courseCode=...
Router.get('/dashboard/community', authenticate, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const postsCol = mongoose.connection.db.collection('posts');
    const user = await User.findById(req.user._id).select('courses').lean();
    const enrolledCodes = Array.isArray(user?.courses) ? user.courses : [];

    const requestedCode = req.query.courseCode ? Number(req.query.courseCode) : null;
    const filter = requestedCode
      ? { courseCode: requestedCode }
      : enrolledCodes.length > 0
      ? { $or: [{ courseCode: { $in: enrolledCodes } }, { authorId: req.user._id }] }
      : { authorId: req.user._id };

    const posts = await postsCol.find(filter).sort({ createdAt: -1 }).limit(30).toArray();
    return res.json({ success: true, posts });
  } catch (error) {
    console.error('Dashboard community error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Saved notes: GET /lms/notes & POST /lms/notes
Router.get('/notes', authenticate, async (req, res) => {
  try {
    const notes = await LessonNote.find({ userId: req.user._id }).sort({ updatedAt: -1 }).lean();
    return res.json({ success: true, notes });
  } catch (error) {
    console.error('Get notes error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

Router.post('/notes', authenticate, async (req, res) => {
  try {
    const courseCode = Number(req.body.courseCode);
    const lessonIndex = Number(req.body.lessonIndex || 0);
    if (!Number.isInteger(courseCode)) {
      return res.status(400).json({ success: false, error: 'Invalid courseCode' });
    }

    const note = await LessonNote.findOneAndUpdate(
      { userId: req.user._id, courseCode, lessonIndex },
      {
        userId: req.user._id,
        courseCode,
        lessonIndex,
        notes: String(req.body.notes || ''),
        codeSnippet: String(req.body.codeSnippet || ''),
        language: String(req.body.language || 'java'),
      },
      { upsert: true, new: true }
    );

    return res.json({ success: true, note });
  } catch (error) {
    console.error('Save note error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Todos: GET /lms/todos, POST /lms/todos, PATCH /lms/todos/:id, DELETE /lms/todos/:id
Router.get('/todos', authenticate, async (req, res) => {
  try {
    const todos = await TodoItem.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, todos });
  } catch (error) {
    console.error('Get todos error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

Router.post('/todos', authenticate, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }
    const courseCode = req.body.courseCode ? Number(req.body.courseCode) : null;
    const todo = await TodoItem.create({ userId: req.user._id, title, courseCode });
    return res.status(201).json({ success: true, todo });
  } catch (error) {
    console.error('Create todo error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

Router.patch('/todos/:id', authenticate, async (req, res) => {
  try {
    const todo = await TodoItem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { completed: Boolean(req.body.completed) },
      { new: true }
    );
    if (!todo) return res.status(404).json({ success: false, error: 'Todo not found' });
    return res.json({ success: true, todo });
  } catch (error) {
    console.error('Update todo error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

Router.delete('/todos/:id', authenticate, async (req, res) => {
  try {
    const resDel = await TodoItem.deleteOne({ _id: req.params.id, userId: req.user._id });
    if (resDel.deletedCount === 0) return res.status(404).json({ success: false, error: 'Todo not found' });
    return res.json({ success: true });
  } catch (error) {
    console.error('Delete todo error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Preferences: GET & PATCH /lms/users/preferences
Router.get('/users/preferences', authenticate, async (req, res) => {
  try {
    let prefs = await UserPreferences.findOne({ userId: req.user._id }).lean();
    if (!prefs) prefs = { theme: 'dark', emailNotifications: true };
    return res.json({ success: true, preferences: prefs });
  } catch (error) {
    console.error('Get preferences error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

Router.patch('/users/preferences', authenticate, async (req, res) => {
  try {
    const update = {};
    if (req.body.theme === 'dark' || req.body.theme === 'light') update.theme = req.body.theme;
    if (typeof req.body.emailNotifications === 'boolean') update.emailNotifications = req.body.emailNotifications;

    const prefs = await UserPreferences.findOneAndUpdate(
      { userId: req.user._id },
      { userId: req.user._id, ...update },
      { upsert: true, new: true }
    );
    return res.json({ success: true, preferences: prefs });
  } catch (error) {
    console.error('Update preferences error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Course Completion Certificate: GET /lms/certificates/:courseCode
Router.get('/certificates/:courseCode', authenticate, async (req, res) => {
  try {
    const courseCode = Number(req.params.courseCode);
    const [user, subject, completedCount] = await Promise.all([
      User.findById(req.user._id).select('name courses').lean(),
      Subject.findOne({ code: courseCode }).select('name classes lessons').lean(),
      LessonProgress.countDocuments({ userId: req.user._id, courseCode }),
    ]);

    if (!user || !(user.courses || []).includes(courseCode)) {
      return res.status(403).json({ success: false, error: 'Not enrolled in this course' });
    }
    if (!subject) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    const total = Math.max((subject.classes || []).length, (subject.lessons || []).length);
    if (total === 0 || completedCount < total) {
      return res.status(400).json({ success: false, error: 'Complete all lessons to unlock your certificate' });
    }

    let cert = await Certificate.findOne({ userId: req.user._id, courseCode }).lean();
    if (!cert) {
      const certificateId = `SS-${courseCode}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      cert = await Certificate.create({ userId: req.user._id, courseCode, certificateId });
    }

    return res.json({
      success: true,
      certificate: {
        certificateId: cert.certificateId,
        issuedAt: cert.issuedAt,
        learnerName: user.name,
        courseName: subject.name,
        courseCode,
      },
    });
  } catch (error) {
    console.error('Certificate error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// AI Performance Coach: GET /lms/dashboard/ai-coach
Router.get('/dashboard/ai-coach', authenticate, async (req, res) => {
  try {
    const [user, progressCount, pendingTodos, notesCount] = await Promise.all([
      User.findById(req.user._id).select('name courses').lean(),
      LessonProgress.countDocuments({ userId: req.user._id }),
      TodoItem.countDocuments({ userId: req.user._id, completed: false }),
      LessonNote.countDocuments({ userId: req.user._id }),
    ]);

    const enrolled = (user?.courses || []).length;
    const tips = [];

    if (enrolled === 0) {
      tips.push('Enroll in your first course to start tracking progress and earning certificates.');
    } else if (progressCount === 0) {
      tips.push('You have enrolled courses waiting—complete your first lesson today to build momentum.');
    } else {
      tips.push(`You have completed ${progressCount} lesson(s) across ${enrolled} course(s). Aim for 1–2 lessons per session.`);
    }

    if (notesCount === 0 && enrolled > 0) {
      tips.push('Try writing short notes or code snippets in Saved Notes—active recall boosts retention.');
    }
    if (pendingTodos > 0) {
      tips.push(`You have ${pendingTodos} pending study task(s) in your To-Do List. Knock out the smallest one next.`);
    }

    return res.json({ success: true, tips });
  } catch (error) {
    console.error('AI coach error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Run Code (LeetCode-style sandbox via Piston API): POST /lms/code/run
const PISTON_RUNTIMES = {
  java: { language: 'java', version: '15.0.2' },
  cpp: { language: 'c++', version: '10.2.0' },
  python: { language: 'python', version: '3.10.0' },
  javascript: { language: 'javascript', version: '18.15.0' },
  c: { language: 'c', version: '10.2.0' },
};

Router.post('/code/run', authenticate, async (req, res) => {
  try {
    const langKey = String(req.body.language || 'java').toLowerCase();
    const runtime = PISTON_RUNTIMES[langKey];
    const code = String(req.body.code || '');
    const stdin = String(req.body.stdin || '');

    if (!runtime) {
      return res.status(400).json({ success: false, error: 'Unsupported language' });
    }
    if (!code.trim()) {
      return res.status(400).json({ success: false, error: 'Code cannot be empty' });
    }

    const response = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ content: code }],
        stdin,
      }),
    });

    const data = await response.json();
    const run = data.run || {};
    return res.json({
      success: true,
      stdout: run.stdout || '',
      stderr: run.stderr || '',
      code: run.code ?? 0,
    });
  } catch (error) {
    console.error('Run code error:', error.message);
    return res.status(500).json({ success: false, error: 'Code execution failed' });
  }
});

module.exports = Router;
